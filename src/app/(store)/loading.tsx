export default function StoreLoading() {
  return (
    <main className="wrap" aria-busy="true" aria-label="Loading marketplace">
      <div className="skeleton skeleton--title" />
      <div className="grid">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="card" key={index}>
            <div className="skeleton skeleton--image" />
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line skeleton--short" />
          </div>
        ))}
      </div>
    </main>
  );
}
