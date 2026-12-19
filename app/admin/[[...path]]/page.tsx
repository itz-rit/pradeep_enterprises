import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { rows, recruiter, accepting } from "../../../lib/db";
import { Logo } from "../../ui";
import { Auth } from "../../forms";
import { Portal } from "../portal";
import Image from "next/image";
import { Check } from "lucide-react";
export const metadata = {
  title: "Recruitment | Pradeep Enterprises",
  robots: { index: false, follow: false },
};
export default async function Admin({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { path = [] } = await params,
    [page] = path;
  if (["login", "forgot-password", "reset-password"].includes(page))
    return (
      <main className="auth">
        <div className="mint">
          <Logo />
          <h1>
            Manage recruitment
            <br /> in one place.
          </h1>
          Review applications, manage job vacancies and track every candidate’s
          progress from one organised dashboard.
          {[
            "Manage job openings",
            "Review candidate applications",
            "Download resumes securely",
            "Track recruitment progress",
            "Schedule interviews",
          ].map((s) => (
            <div key={s}>
              <Check /> {s}
            </div>
          ))}
          <Image src="/0.webp" width={190} height={190} alt="Home appliances" />
        </div>
        <div>
          <div className="stack w-full max-w-md mx-auto">
            <h2>
              {page === "login"
                ? "Welcome back"
                : page === "forgot-password"
                  ? "Recover access"
                  : "Set a new password"}
            </h2>
            {page === "login" &&
              "Sign in to manage Pradeep Enterprises recruitment."}
            <Auth mode={page.split("-")[0]} />
            {page === "login" ? (
              <Link href="/admin/forgot-password">Forgot password?</Link>
            ) : (
              <Link href="/admin/login">Back to login</Link>
            )}
            <Link href="/">← Back to careers</Link>
          </div>
        </div>
      </main>
    );
  const email = await recruiter();
  if (!email) redirect("/admin/login");
  if (!page) redirect("/admin/dashboard");
  if (
    ![
      "jobs",
      "dashboard",
      "applications",
      "shortlisted",
      "selected",
      "reports",
      "interviews",
      "settings",
      "account",
    ].includes(page)
  )
    notFound();
  const [jobs, candidates, accept] = await Promise.all([
    rows("jobs"),
    rows("applications"),
    accepting(),
  ]);
  return (
    <Portal
      key={path.join("/")}
      {...{
        path,
        email,
        jobs,
        candidates,
        accept,
        query: (await searchParams).q || "",
      }}
    />
  );
}
