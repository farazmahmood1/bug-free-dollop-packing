import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/Logo";
import { isAdmin, missingSetup } from "@/lib/admin";

export const metadata: Metadata = { title: "Log in" };

async function Login() {
  await connection();
  const missing = missingSetup();
  // Visitors to the real site do not need to know what is missing.
  if (missing) return <p role="status" className="mt-6 rounded-lg border border-orange bg-orange/10 px-5 py-4">{process.env.NODE_ENV === "production" ? "The admin page is not set up yet." : missing}</p>;
  // If the database is down, still show the form: logging in will explain the problem.
  if (await isAdmin().catch(() => false)) redirect("/admin");
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-md px-5 py-20">
      <Logo />
      <h1 className="mt-14 text-4xl font-light">Admin</h1>
      <Suspense><Login /></Suspense>
    </main>
  );
}
