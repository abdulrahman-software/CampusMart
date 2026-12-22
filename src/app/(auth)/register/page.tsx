import Link from "next/link";
import { RegisterForm } from "../register-form";

export default function RegisterPage() {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="brand" href="/">CampusMart</Link>
        <h1>Create your account</h1>
        <p>Join the campus marketplace as a buyer.</p>
        <RegisterForm />
        <p>Already registered? <Link href="/login">Sign in</Link></p>
      </section>
    </main>
  );
}