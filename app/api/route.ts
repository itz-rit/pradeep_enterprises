import {
  accepting,
  cloud,
  limit,
  local,
  recruiter,
  rows,
  save,
  session,
  site,
} from "../../lib/db";
import {
  active,
  states,
  statuses,
  fields,
  type Candidate,
} from "../../lib/model";
import { z } from "zod";
import { readFile, writeFile, unlink } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import { cookies } from "next/headers";
const str = z.string().trim().max(2000),
  required = str.min(1),
  phone = z.string().regex(/^[6-9]\d{9}$/),
  uuid = z.uuid();
const fail = (error = "Check your details and try again.", status = 400) =>
  Response.json({ error }, { status });
export async function GET(req: Request) {
  if (!(await recruiter())) return fail("Sign in required", 401);
  const id = uuid.safeParse(new URL(req.url).searchParams.get("id"));
  if (!id.success) return fail();
  const [a] = await rows("applications", id.data);
  if (!a?.resume) return fail();
  const file = local
    ? new Blob([new Uint8Array(await readFile(".local/" + a.resume))])
    : (await cloud().storage.from("resumes").download(a.resume)).data;
  return file
    ? new Response(file, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="resume.pdf"',
          "Cache-Control": "private,no-store",
        },
      })
    : fail();
}
export async function POST(req: Request) {
  try {
    if (
      req.headers.get("origin") !== site ||
      Number(req.headers.get("content-length")) > 3500000
    )
      return fail("Request denied", 403);
    const f = await req.formData(),
      v = Object.fromEntries(f),
      op = required.parse(v.op);
    const now = new Date().toISOString(),
      ok = (data: object = {}) => Response.json(data);
    if (
      ["login", "forgot", "apply", "track", "reset"].includes(op) &&
      !(await limit(op + (req.headers.get("x-real-ip") || "local")))
    )
      return fail("Please wait a minute before retrying.", 429);
    if (op === "login" || op === "forgot") {
      const email = z.email().parse(v.email);
      if (op === "forgot") {
        if (local)
          return fail(
            "Local development uses LOCAL_PASSWORD in .env.local. Email recovery requires Supabase.",
          );
        const { error } = await cloud(true).auth.resetPasswordForEmail(email, {
          redirectTo: site + "/admin/reset-password",
        });
        return error ? fail("Recovery unavailable. Try again later.") : ok();
      }
      const password = required.parse(v.password);
      const token = local
        ? email === process.env.LOCAL_EMAIL &&
          password === process.env.LOCAL_PASSWORD
          ? "local"
          : ""
        : (await cloud(true).auth.signInWithPassword({ email, password })).data
            .session?.access_token;
      if (!token) return fail("Invalid recruiter credentials.");
      await session(token);
      if (!(await recruiter())) {
        await session();
        return fail("Invalid recruiter credentials.");
      }
      return ok();
    }
    if (op === "logout") {
      await session();
      return ok();
    }
    if (op === "reset") {
      if (local)
        return fail("Change LOCAL_PASSWORD in .env.local and restart.");
      const token = String(v.token || (await cookies()).get("pe")?.value || "");
      const c = cloud(),
        {
          data: { user },
        } = await c.auth.getUser(token);
      if (
        !user ||
        !(
          await c
            .from("recruiter_profiles")
            .select("id")
            .eq("id", user.id)
            .maybeSingle()
        ).data
      )
        return fail("Request a new recovery link.");
      const { error } = await c.auth.admin.updateUserById(user.id, {
        password: str.min(12).parse(v.password),
      });
      if (error) return fail();
      await c.auth.admin.signOut(token);
      await session();
      return ok();
    }
    if (op === "track") {
      const ref = required.parse(v.reference).toUpperCase(),
        mobile = phone.parse(v.mobile);
      const a = local
        ? (await rows("applications")).find(
            (x) => x.reference === ref && x.mobile === mobile,
          )
        : ((
            await cloud()
              .from("applications")
              .select("data")
              .eq("data->>reference", ref)
              .eq("data->>mobile", mobile)
              .maybeSingle()
          ).data?.data as Candidate | undefined);
      if (!a) return fail("No matching application found.");
      const i = a.interviews.at(-1);
      return ok({
        title: a.title,
        status: a.status,
        created: a.created,
        updated: a.updated,
        history: a.history.map(({ status, date }) => ({ status, date })),
        interview: i?.approved
          ? { mode: i.mode, place: i.place, date: i.date, state: i.state }
          : null,
      });
    }
    if (op === "apply") {
      const [j] = await rows("jobs", uuid.parse(v.job));
      if (!j || !active(j) || !(await accepting()))
        return fail("Applications are closed.");
      const details = Object.fromEntries(
        fields.map((k) => [k, str.parse(v[k] || "")]),
      ) as Pick<Candidate, (typeof fields)[number]>;
      required.parse(details.name);
      required.parse(details.location);
      phone.parse(details.mobile);
      if (details.whatsapp) phone.parse(details.whatsapp);
      if (details.email) z.email().parse(details.email);
      if (v.consent !== "on") return fail("Consent is required.");
      const id = uuid.parse(v.id),
        file = v.resume;
      let resume = "";
      if (file instanceof File && file.size) {
        if (file.type !== "application/pdf" || file.size > 3145728)
          return fail("Choose a PDF up to 3 MB.");
        const buf = Buffer.from(await file.arrayBuffer());
        try {
          if (
            !buf.toString("ascii", 0, 5).startsWith("%PDF-") ||
            !(
              await PDFDocument.load(buf, { throwOnInvalidObject: true })
            ).getPageCount()
          )
            throw Error();
        } catch {
          return fail("Choose a readable, unencrypted PDF.");
        }
        if (!local || process.env.SCAN_URL) {
          const scan = await fetch(process.env.SCAN_URL!, {
            method: "POST",
            body: new Uint8Array(buf),
            headers: {
              Authorization: "Bearer " + process.env.SCAN_TOKEN,
              "Content-Type": "application/pdf",
            },
            redirect: "error",
            signal: AbortSignal.timeout(15000),
          });
          if (!scan.ok || (await scan.json()).clean !== true)
            return fail("Résumé did not pass scanning.");
        }
        resume = crypto.randomUUID() + ".pdf";
        if (local) await writeFile(".local/" + resume, buf);
        else if (
          (
            await cloud()
              .storage.from("resumes")
              .upload(resume, buf, { contentType: "application/pdf" })
          ).error
        )
          return fail("Upload failed.");
      }
      const reference =
        "PE-" +
        crypto.randomUUID().replaceAll("-", "").slice(0, 20).toUpperCase();
      try {
        if (
          local &&
          (!active((await rows("jobs", j.id))[0]) || !(await accepting()))
        )
          throw Error();
        await save(
          "applications",
          {
            ...details,
            id,
            job: j.id,
            title: j.title,
            reference,
            resume,
            created: now,
            updated: now,
            status: "Submitted",
            archived: false,
            history: [{ status: "Submitted", date: now, actor: "Candidate" }],
            notes: [],
            interviews: [],
            consent: now,
          } as Candidate,
          "candidate",
          true,
        );
      } catch {
        if (resume) {
          if (local) await unlink(".local/" + resume);
          else await cloud().storage.from("resumes").remove([resume]);
        }
        return fail("Unable to save. Check whether you already submitted.");
      }
      return ok({ reference });
    }
    const actor = await recruiter();
    if (!actor) return fail("Please sign in again.", 401);
    if (op === "settings") {
      await save(
        "settings",
        {
          id: "00000000-0000-4000-8000-000000000000",
          accept: v.accept === "on",
        },
        actor,
      );
      return ok();
    }
    if (op === "job") {
      const j = z
        .object({
          title: required,
          slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
          description: str,
          salary: z.coerce.number().int().positive(),
          experience: required,
          location: required,
          responsibilities: required,
          skills: str,
          training: str,
          deadline: z.union([z.literal(""), z.iso.date()]),
          status: z.enum(states),
        })
        .parse(v);
      const old = v.id ? (await rows("jobs", uuid.parse(v.id)))[0] : undefined;
      await save(
        "jobs",
        {
          ...j,
          id: old?.id || crypto.randomUUID(),
          basic: v.basic === "on",
          incentive: v.incentive === "on",
          created: old?.created || now,
          published:
            j.status === "Published" && old?.status !== "Published"
              ? now
              : old?.published,
        },
        actor,
        !old,
      );
      return ok();
    }
    for (const id of z.array(uuid).min(1).max(100).parse(f.getAll("id"))) {
      const [a] = await rows("applications", id);
      let status = a.status;
      if (op === "status") status = z.enum(statuses).parse(v.status);
      else if (op === "note")
        a.notes.push(now + " · " + actor + " · " + required.parse(v.note));
      else if (op === "archive") a.archived = !a.archived;
      else if (op === "interview") {
        const i = z
          .object({
            mode: required,
            place: required,
            notes: str,
            date: z.iso.datetime({ local: true }),
            state: z.enum(["Scheduled", "Cancelled", "Completed"]),
          })
          .parse(v);
        a.interviews.push({
          ...i,
          date: new Date(i.date + "+05:30").toISOString(),
          approved: v.approved === "on",
        });
        status =
          i.state === "Scheduled"
            ? "Interview Scheduled"
            : a.status === "Interview Scheduled"
              ? "Under Review"
              : a.status;
      } else return fail();
      if (a.status !== status) {
        a.status = status;
        a.history.push({ status, date: now, actor });
      }
      await save("applications", a, actor);
    }
    return ok();
  } catch (e) {
    return fail(
      e instanceof z.ZodError
        ? "Check " + String(e.issues[0].path[0] || "input") + " and retry."
        : "Could not complete the request. Check configuration or try again later.",
    );
  }
}
