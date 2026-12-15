import { Reveal } from "../components/Reveal"

const CASES = [
  {
    id: "one-garment",
    index: "04.1",
    tag: "SHOOTLESS STUDIO",
    title: "ONE GARMENT, TWELVE CHANNELS",
    line: "One flat-lay, a full PDP suite and a multi-environment campaign.",
    href: "/work/one-garment-twelve-channels",
    image: "https://www.shootless.co.uk/images/shootless-model-26.webp",
    alt: "On-model e-commerce image produced with Shootless from a garment flat-lay",
    accent: "var(--orange)",
  },
  {
    id: "sample-tracking",
    index: "04.2",
    tag: "STUDIO SYSTEMS",
    title: "BUILT FOR ZERO-LOSS SAMPLE TRACKING",
    line: "A QR and rail-tracking dashboard designed to end missing samples.",
    href: "/work/sample-tracking-system",
    image: "/portfolio/sample-system-concept-1200.webp",
    alt: "Sample tracking dashboard interface showing samples by production stage",
    accent: "var(--mint)",
  },
  {
    id: "offset",
    index: "04.3",
    tag: "IN-HOUSE BRAND · LIVE",
    title: "OFF SET ≠: AN APPAREL LABEL FROM ZERO",
    line: "Identity, studio, campaign and Shopify, all run by us.",
    href: "/work/offset-case-study",
    image: "/portfolio/the-rail-editorial.webp",
    alt: "OFF SET original graphic clothing on a studio garment rail",
    accent: "#5B8CFF",
  },
]

export function CaseStudies() {
  return (
    <section className="section case-studies" id="case-studies" aria-labelledby="case-studies-title">
      <Reveal>
        <div className="section-head">
          <div>
            <div className="eyebrow">04 // PROOF OF CONCEPT</div>
            <h2 className="display section-head-title" id="case-studies-title">REAL BRIEFS. REAL CONSTRAINTS.<br />SHOWN IN FULL.</h2>
          </div>
          <p>Self-initiated productions, run to the same commercial briefs, deadlines and quality bar as client work, so you can see exactly how we operate.</p>
        </div>
      </Reveal>
      <div className="case-grid">
        {CASES.map((c) => (
          <Reveal key={c.id}>
            <a className="case-card" id={c.id} href={c.href}>
              <div className="case-visual"><img src={c.image} alt={c.alt} loading="lazy" decoding="async" /></div>
              <div className="case-info">
                <span className="case-tag" style={{ color: c.accent }}>{c.index} // {c.tag}</span>
                <h3 className="display">{c.title}</h3>
                <p>{c.line}</p>
                <span className="case-link" style={{ color: c.accent }}>VIEW CASE STUDY →</span>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
