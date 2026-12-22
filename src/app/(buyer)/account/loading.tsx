export default function AccountLoading() {
  return (
    <main className="account-shell" aria-busy="true" aria-label="Loading account">
      <aside className="account-sidebar"><div className="skeleton skeleton--line" /></aside>
      <section className="account-content">
        <div className="skeleton skeleton--title" />
        <div className="grid">{Array.from({ length: 2 }, (_, index) => <div className="card skeleton skeleton--image" key={index} />)}</div>
      </section>
    </main>
  );
}
