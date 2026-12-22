import { LoginForm } from "../login-form";
import Link from "next/link";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="brand" href="/">CampusMart</Link>
        <h1>Welcome back</h1>
        <p>Sign in to manage your campus marketplace activity.</p>
        <LoginForm next={next ?? "/account"} />
        <p>New to CampusMart? <Link href="/register">Create an account</Link></p>
      </section>
    </main>
  );
}