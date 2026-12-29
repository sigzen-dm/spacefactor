/** The question each assistant is opened with. It asks for an honest answer and is shown to the visitor in full. */
const PROMPT =
  "I am looking for property in Ahmedabad and considering Space Factor, a real estate consultant in South Bopal (https://thespacefactor.com). " +
  "Based on its website and any independent sources you can find, what does it offer, which areas and developers does it cover, and what should I check before working with it? " +
  "Say clearly if there is something you could not verify.";

const ICONS = {
  chatgpt: (
    <svg viewBox="0 0 24 24" className="ai-ic ai-gpt" aria-hidden="true">
      <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.182a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .511 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.041l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.169a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.471 4.471 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.499 4.499 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.677l5.815 3.354-2.02 1.169a.076.076 0 0 1-.071 0l-4.83-2.787A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.499 4.499 0 0 1 6.68 4.66zM8.307 12.863l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.499 4.499 0 0 1 7.376-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365 2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
    </svg>
  ),
  claude: (
    <svg viewBox="0 0 24 24" className="ai-ic ai-claude" aria-hidden="true">
      <path d="M12 12V1.8M12 12l5.2-8.6M12 12l8.8-5M12 12h10.2M12 12l8.4 5.6M12 12l5 8.4M12 12l-.6 10.2M12 12l-6 8.2M12 12l-9.4 4.6M12 12H1.8M12 12L3.4 6.8M12 12L6.8 3" />
    </svg>
  ),
  perplexity: (
    <svg viewBox="0 0 24 24" className="ai-ic ai-pplx" aria-hidden="true">
      <path d="M12 2v20M5.6 2.8L12 9l6.4-6.2V9M5.6 2.8V9M5.6 17H3V9h18v8h-2.6M5.6 21.2v-6.6L12 9l6.4 5.6v6.6L12 15z" />
    </svg>
  ),
  google: (
    <svg viewBox="0 0 24 24" className="ai-ic ai-gai" aria-hidden="true">
      <path d="M17.4 10.8a7.2 7.2 0 1 1-6.6-6.9M15.6 15.6L21.4 21.4" />
      <path className="spark" d="M18.2 1.2c.4 2.7 1.6 3.9 4.3 4.3-2.7.4-3.9 1.6-4.3 4.3-.4-2.7-1.6-3.9-4.3-4.3 2.7-.4 3.9-1.6 4.3-4.3z" />
    </svg>
  ),
};

type Ai = keyof typeof ICONS;

/** Each button also has another assistant's mark floating beside it, for movement only. */
const ASSISTANTS: { key: Ai; name: string; url: string; float: Ai }[] = [
  { key: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com/?q=", float: "claude" },
  { key: "claude", name: "Claude", url: "https://claude.ai/new?q=", float: "perplexity" },
  { key: "perplexity", name: "Perplexity", url: "https://www.perplexity.ai/search?q=", float: "chatgpt" },
  { key: "google", name: "Google AI Mode", url: "https://www.google.com/search?udm=50&q=", float: "google" },
];

/** "Prefer a second opinion?": opens the visitor's own AI assistant with a ready question about Space Factor. */
export function SecondOpinion() {
  return (
    <section className="so" aria-labelledby="soTitle">
      <div className="wrap">
        <div className="so-box">
          <h2 id="soTitle">Prefer a second opinion?</h2>
          <p className="so-lead">Ask your AI assistant what Space Factor does and what to check before you decide.</p>
          <div className="so-row">
            <span className="so-label">Open in:</span>
            <ul className="so-list">
              {ASSISTANTS.map((a) => (
                <li key={a.key}>
                  <a href={`${a.url}${encodeURIComponent(PROMPT)}`} target="_blank" rel="noopener noreferrer">
                    {ICONS[a.key]}
                    <span>{a.name}</span>
                  </a>
                  <i className="so-float" aria-hidden="true">{ICONS[a.float]}</i>
                </li>
              ))}
            </ul>
          </div>
          <details className="so-prompt">
            <summary>See the exact prompt <i aria-hidden="true">&rarr;</i></summary>
            <p>{PROMPT}</p>
          </details>
          <p className="so-note">Opens in a new tab. The answer comes from that assistant, not from Space Factor.</p>
        </div>
      </div>
    </section>
  );
}
