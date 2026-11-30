import Image from "next/image";

interface Props {
  developers: string[];
  localities: string[];
}

/**
 * "Why Space Factor": four rounded cards in a row, in the style of Shivalik's "A Shivalik Standard" (photo on top, title and
 * text below). The text is unchanged. Photos are project photos until the client sends their own. Chips use real data only.
 */
export function WhyStack({ developers, localities }: Props) {
  const cards: { t: string; p: string; img: string; chips: string[]; hq?: string }[] = [
    {
      t: "One team, start to finish",
      p: "Space Factor guides you from the first site visit to the final paperwork, whether you are buying, leasing or investing.",
      img: "/images/projects/le-parque.jpg",
      chips: ["First site visit", "Buy", "Lease", "Invest", "Final paperwork"],
    },
    {
      t: "Trusted developer partners",
      p: "We work with nine partner developers, including Gala, Sheladia and Safal.",
      img: "/images/projects/sun-footprints.jpg",
      chips: developers,
    },
    {
      t: "Local to Shela and South Bopal",
      p: "Our office is in South Bopal, and we cover Shela, Bopal-Ambli, Sanand and Wapa.",
      img: "/images/projects/elenza-greenwood.jpg",
      chips: localities.filter((l) => l !== "South Bopal"),
      hq: "South Bopal (our office)",
    },
    {
      t: "Clear facts on every project",
      p: "Each project page lists its location, configurations, status and RERA number. Prices are shared on request.",
      img: "/images/projects/gamara-hills.jpg",
      chips: ["Location", "Configurations", "Status", "RERA number", "Price on request"],
    },
  ];
  return (
    <ol className="wk">
      {cards.map((c, i) => (
        <li key={c.t} className="wk-card">
          <div className="wk-img">
            <Image src={c.img} alt="" fill sizes="(max-width:760px) 80vw, 280px" />
            <span className="wk-n" aria-hidden="true">0{i + 1}</span>
          </div>
          <div className="wk-bd">
            <h3>{c.t}</h3>
            <p>{c.p}</p>
            <ul className="wk-chips">
              {c.hq && <li className="hq">{c.hq}</li>}
              {c.chips.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}
