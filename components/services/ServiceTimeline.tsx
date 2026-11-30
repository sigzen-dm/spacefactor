/** "How it works" as a vertical timeline: a line with a numbered dot per step, the step title and its text. Pure markup, no script. */
export function ServiceTimeline({ steps }: { steps: { title: string; text: string }[] }) {
  if (!steps.length) return null;
  return (
    <ol className="sx-tl">
      {steps.map((st, i) => (
        <li key={st.title} className="rv">
          <span className="sx-dot" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <h3>{st.title}</h3>
            <p>{st.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
