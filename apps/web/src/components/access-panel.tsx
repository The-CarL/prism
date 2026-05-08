export function AccessPanel({ body, title }: { body: string; title: string }) {
  return (
    <section className="access-panel" aria-labelledby="access-panel-heading">
      <p className="panel-label">Access</p>
      <h2 id="access-panel-heading">{title}</h2>
      <p>{body}</p>
    </section>
  );
}
