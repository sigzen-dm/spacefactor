import type { Service } from "@/lib/types";

/**
 * Line illustrations for the six services, used in the Services menu, the Services page and each service page.
 * Drawn as inline SVG so they stay sharp at any size; accent strokes follow the site accent colour (.sgx rules in inner.css).
 */
const BG = (
  <>
    <rect width="300" height="400" fill="#121212"/>
    <circle cx="150" cy="215" r="128" fill="#1b1b1b"/>
    <circle cx="150" cy="215" r="100" fill="none" stroke="#2e2e2e" strokeWidth="1.5" strokeDasharray="3 7"/>
    <circle cx="46" cy="352" r="3" className="af0"/>
    <circle cx="262" cy="96" r="4" className="af0" opacity=".8"/>
    <circle cx="40" cy="120" r="2.5" fill="#555"/>
    <circle cx="268" cy="330" r="2.5" fill="#555"/>
  </>
);

const ART: Record<Service["icon"], React.ReactNode> = {
  buy: (
    <>
      <g fill="none" stroke="#f1f1f1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M96 236V172L150 126l54 46v64z" fill="#121212"/>
      <path d="M80 178L150 114l70 64"/>
      <rect x="132" y="190" width="36" height="46" rx="3" className="af"/>
      <rect x="104" y="184" width="18" height="18" rx="2"/>
      <path d="M96 236h108"/>
      <path d="M240 150v88"/>
      <rect x="226" y="150" width="44" height="30" rx="4" fill="#121212"/>
      <path d="M234 161h28M234 170h16"/>
      <path d="M104 292h84M176 282l12 10-12 10" className="a"/>
      <path d="M196 326h-84M124 316l-12 10 12 10"/>
      </g>
    </>
  ),
  lease: (
    <>
      <g fill="none" stroke="#f1f1f1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <g transform="rotate(-8 150 190)">
      <rect x="96" y="108" width="112" height="150" rx="10" fill="#121212"/>
      <path d="M114 138h76M114 158h76M114 178h46"/>
      <path d="M114 228c10-16 18 8 28-4s14-8 24 0 10 6 24-4" className="a"/>
      </g>
      <g transform="rotate(-32 184 300)" className="a">
      <circle cx="150" cy="300" r="24" fill="#121212"/>
      <circle cx="150" cy="300" r="8"/>
      <path d="M174 300h86M238 300v18M254 300v14" />
      </g>
      <circle cx="150" cy="300" r="0"/>
      </g>
    </>
  ),
  invest: (
    <>
      <g fill="none" stroke="#f1f1f1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M72 292h160"/>
      <rect x="86" y="238" width="26" height="54" rx="4" fill="#121212"/>
      <rect x="122" y="212" width="26" height="80" rx="4" fill="#121212"/>
      <rect x="158" y="180" width="26" height="112" rx="4" fill="#121212"/>
      <rect x="194" y="144" width="26" height="148" rx="4" className="af"/>
      <path d="M92 214L132 188L166 158L208 112" className="a"/>
      <path d="M190 110h20v20" className="a"/>
      <path d="M84 330v8a24 7 0 0 0 48 0v-8"/>
      <ellipse cx="108" cy="330" rx="24" ry="7" fill="#121212"/>
      <path d="M150 336v6a22 6 0 0 0 44 0v-6"/>
      <ellipse cx="172" cy="336" rx="22" ry="6" fill="#121212"/>
      </g>
    </>
  ),
  proj: (
    <>
      <g fill="none" stroke="#f1f1f1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="84" y="206" width="84" height="94" fill="#121212"/>
      <path d="M84 238h84M84 270h84M112 206v94M140 206v94"/>
      <rect x="84" y="176" width="84" height="30" strokeDasharray="5 6"/>
      <path d="M214 300l12-26-12-26 12-26-12-26 12-26-12-26 12-26"/>
      <path d="M214 300V118M226 300V118"/>
      <path d="M104 114h166" className="a"/>
      <path d="M220 114l12-20 12 20"/>
      <rect x="254" y="114" width="16" height="16" rx="2" className="af"/>
      <path d="M132 114v52" className="a"/>
      <rect x="123" y="166" width="18" height="14" rx="2" className="af"/>
      <path d="M70 300h200"/>
      </g>
    </>
  ),
  manage: (
    <>
      <g fill="none" stroke="#f1f1f1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M84 250V190L134 148l50 42v60z" fill="#121212"/>
      <path d="M68 194L134 138l66 56"/>
      <rect x="118" y="206" width="32" height="44" rx="3"/>
      <path d="M84 250h100"/>
      <path d="M216 214l38 12v30c0 22-17 34-38 42-21-8-38-20-38-42v-30z" fill="#121212" className="a"/>
      <path d="M198 262l12 12 24-26" className="a"/>
      <circle cx="232" cy="140" r="17" className="a" strokeWidth="8" strokeDasharray="6.7 6.7"/>
      <circle cx="232" cy="140" r="9" fill="#121212"/>
      </g>
    </>
  ),
  interior: (
    <>
      <g fill="none" stroke="#f1f1f1" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="102" y="112" width="80" height="58" rx="4" fill="#121212"/>
      <path d="M110 162l22-28 16 18 12-12 14 22"/>
      <circle cx="160" cy="128" r="5" className="af"/>
      <ellipse cx="150" cy="304" rx="104" ry="12" fill="#1f1f1f" stroke="#2e2e2e"/>
      <rect x="96" y="210" width="108" height="42" rx="14" fill="#121212"/>
      <rect x="88" y="240" width="124" height="34" rx="12" fill="#121212"/>
      <rect x="78" y="224" width="22" height="50" rx="10" fill="#121212"/>
      <rect x="200" y="224" width="22" height="50" rx="10" fill="#121212"/>
      <rect x="112" y="224" width="34" height="26" rx="8" className="af0"/>
      <path d="M104 274v16M196 274v16"/>
      <path d="M250 292V198"/>
      <path d="M238 292h24"/>
      <path d="M236 198l8-34h12l8 34z" className="af"/>
      <path d="M52 294l4-24h22l4 24z" fill="#121212"/>
      <path d="M67 270c-14-8-14-24-2-34 4 14 6 22 2 34zM67 270c12-8 16-20 12-32-8 10-12 18-12 32z"/>
      </g>
    </>
  ),
};

export function ServiceGraphic({ icon, className = "" }: { icon: Service["icon"]; className?: string }) {
  return (
    <svg className={`sgx ${className}`.trim()} viewBox="0 0 300 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      {BG}
      {ART[icon]}
    </svg>
  );
}
