export default function Loading() {
  return (
    <div className="container-x animate-pulse py-12" aria-busy="true" aria-label="Loading">
      <div className="h-4 w-32 rounded bg-line" />
      <div className="mt-4 h-10 w-64 rounded bg-line" />
      <div className="mt-10 h-40 rounded-2xl bg-line/60" />
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="h-20 rounded-2xl bg-line/60" />
        <div className="h-20 rounded-2xl bg-line/60" />
        <div className="h-20 rounded-2xl bg-line/60" />
      </div>
    </div>
  );
}
