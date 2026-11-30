export interface HeroCard {
  name: string;
  loc: string;
  status: string;
  img: string;
  href: string;
}

/**
 * Brief 6.1: one strong image, the H1 and a short line. The search box was removed at the client's request;
 * visitors browse from Featured Projects and the Projects page filters.
 * Layout follows the Shivalik reference: a full-height photo, a large light headline with one bold italic phrase,
 * a small spaced-caps line and a scroll cue. The photos crossfade slowly with CSS only (still under reduced motion).
 */
export function Hero({ cards }: { cards: HeroCard[] }) {
  return (
    <section className="hero dk" id="hero" aria-labelledby="hero-h" style={{ ["--n" as string]: cards.length }}>
      <div className="bgs" aria-hidden="true">
        {cards.map((c, i) => (
          <div key={c.name} className="bgimg" style={{ backgroundImage: `url(${c.img})`, ["--i" as string]: i }} />
        ))}
      </div>
      <div className="shade" />
      <div className="hero-in wrap">
        <h1 id="hero-h">
          Residential &amp; Commercial Projects in Shela, South Bopal &amp; <em>West Ahmedabad</em>
        </h1>
        <p className="tag">Explore residential and commercial projects from trusted developers, with expert advice from Space Factor.</p>
      </div>
      <a className="hero-cue" href="#projects" aria-label="Scroll to featured projects">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </a>
    </section>
  );
}
