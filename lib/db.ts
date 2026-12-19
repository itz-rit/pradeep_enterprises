import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { mkdirSync } from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import jobs from "./jobs.json";
import type { Job, Candidate } from "./model";
const env = process.env;
export const local = !env.SUPABASE_URL && env.NODE_ENV === "development";
export const site = env.SITE_URL || "http://localhost:3000";
export const cloud = (auth = false) =>
  createClient(
    env.SUPABASE_URL!,
    auth ? env.SUPABASE_ANON_KEY! : env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
type Tables = {
  jobs: Job;
  applications: Candidate;
  sessions: { id: string; expires: number; email: string };
  settings: { id: string; accept: boolean; updated?: string };
};
let db: DatabaseSync;
function sqlite() {
  if (!local) throw Error();
  if (!db) {
    mkdirSync(".local", { recursive: true });
    db = new (
      process.getBuiltinModule("node:sqlite") as typeof import("node:sqlite")
    ).DatabaseSync(".local/portal.db");
    db.exec(
      "create table if not exists records(t text,id text,data text,primary key(t,id));create unique index if not exists slug on records(json_extract(data,'$.slug')) where t='jobs';create table if not exists limits(k text primary key,n integer);create table if not exists audit(t,id,actor,stamp)",
    );
    for (const j of jobs)
      db.prepare("insert or ignore into records values(?,?,?)").run(
        "jobs",
        j.id,
        JSON.stringify({
          ...j,
          created: new Date().toISOString(),
          published: new Date().toISOString(),
        }),
      );
  }
  return db;
}
export async function rows<T extends keyof Tables>(
  t: T,
  id?: string,
): Promise<Tables[T][]> {
  if (local)
    return sqlite()
      .prepare(
        "select data from records where t=? and (? is null or id=?) order by rowid",
      )
      .all(t, id ?? null, id ?? null)
      .map((r) => JSON.parse(String(r.data)));
  const result: Tables[T][] = [];
  for (let i = 0; ; i += 500) {
    let q = cloud()
      .from(t)
      .select("data,created_at")
      .order("created_at")
      .order("id")
      .range(i, i + 499);
    if (id) q = q.eq("id", id);
    const { data, error } = await q;
    if (error) throw Error();
    result.push(
      ...data.map((r) =>
        t === "jobs"
          ? { created: r.created_at, published: r.created_at, ...r.data }
          : r.data,
      ),
    );
    if (data.length < 500) return result;
  }
}
export async function save<T extends keyof Tables>(
  t: T,
  r: Tables[T],
  actor = "candidate",
  insert = false,
) {
  const stamp = new Date().toISOString(),
    data = { ...r, updated: stamp };
  if (local) {
    const d = sqlite();
    if (t === "applications" && !insert) {
      if (
        !d
          .prepare(
            "update records set data=? where t=? and id=? and json_extract(data,'$.updated')=?",
          )
          .run(JSON.stringify(data), t, r.id, (r as Candidate).updated).changes
      )
        throw Error();
    } else
      d.prepare(
        "insert into records values(?,?,?) " +
          (insert ? "" : "on conflict(t,id) do update set data=excluded.data"),
      ).run(t, r.id, JSON.stringify(data));
    d.prepare("insert into audit values(?,?,?,?)").run(t, r.id, actor, stamp);
  } else {
    const table = cloud().from(t),
      value = { id: r.id, data, actor };
    const { error } = await (insert
      ? table.insert(value)
      : t === "applications"
        ? table
            .update({ data, actor })
            .eq("id", r.id)
            .eq("data->>updated", (r as Candidate).updated)
            .select("id")
            .single()
        : table.upsert(value));
    if (error) throw Error();
  }
}
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export async function limit(key: string) {
  const k = hash(key) + Math.floor(Date.now() / 60000);
  if (local)
    return (
      Number(
        sqlite()
          .prepare(
            "insert into limits values(?,1) on conflict(k) do update set n=n+1 returning n",
          )
          .get(k)?.n,
      ) <= 12
    );
  const { data, error } = await cloud().rpc("hit", { bucket: k });
  return !error && data <= 12;
}
export async function session(token?: string) {
  const jar = await cookies();
  if (local && token) {
    token = randomUUID();
    await save(
      "sessions",
      {
        id: hash(token),
        expires: Date.now() + 3600000,
        email: env.LOCAL_EMAIL!,
      },
      "local",
    );
  }
  if (token)
    jar.set("pe", token, {
      httpOnly: true,
      secure: !local,
      sameSite: "lax",
      path: "/",
      maxAge: 3600,
    });
  else {
    const old = jar.get("pe")?.value;
    if (old) {
      if (local)
        sqlite()
          .prepare("delete from records where t='sessions' and id=?")
          .run(hash(old));
      else await cloud().auth.admin.signOut(old);
    }
    jar.delete("pe");
  }
}
export async function recruiter() {
  const token = (await cookies()).get("pe")?.value;
  if (!token) return;
  if (local) {
    const [s] = await rows("sessions", hash(token));
    if (s?.expires > Date.now() && s.email === env.LOCAL_EMAIL) return s.email;
    return;
  }
  const c = cloud(),
    {
      data: { user },
    } = await c.auth.getUser(token);
  if (
    user &&
    (
      await c
        .from("recruiter_profiles")
        .select("id")
        .eq("id", user.id)
        .maybeSingle()
    ).data
  )
    return user.email;
}
export const accepting = async () =>
  (await rows("settings"))[0]?.accept !== false;
