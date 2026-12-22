export default function AuthLoading() {
  return (
    <main className="auth-page" aria-busy="true" aria-label="Loading sign-in form">
      <section className="auth-card">
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line skeleton--short" />
      </section>
    </main>
  );
}
