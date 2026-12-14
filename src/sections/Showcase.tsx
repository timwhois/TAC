import { useState, type ReactNode } from "react"
import { Reveal } from "../components/Reveal"

const archive = "https://www.shootless.co.uk/images/"

function ShootlessProof() {
  const [campaign, setCampaign] = useState(false)
  return (
    <figure className="shootless-proof">
      <div className="shootless-proof-head"><span>01 / PRODUCT REFERENCES</span><span>02 / IMAGERY POSSIBILITIES</span></div>
      <div className="shootless-proof-images">
        <div className="shootless-proof-input">
          <img src={archive + "shootless-model-23.webp"} alt="White bandeau garment flat" loading="lazy" decoding="async" />
          <img src={archive + "shootless-model-24.webp"} alt="Cream wide-leg trousers product flat" loading="lazy" decoding="async" />
          <img src={archive + "shootless-model-25.webp"} alt="Black chunky sandals product flat" loading="lazy" decoding="async" />
        </div>
        <div className="shootless-proof-output">
          <img src={archive + "shootless-model-26.webp"} alt="Shootless archive: on-model studio ecommerce imagery" loading="lazy" decoding="async" hidden={campaign} />
          <img src={archive + "shootless-model-29.webp"} alt="Shootless archive: outdoor lifestyle campaign imagery" loading="lazy" decoding="async" hidden={!campaign} />
        </div>
      </div>
      <div className="shootless-proof-tabs" role="group" aria-label="Choose imagery example">
        <button type="button" aria-pressed={!campaign} onClick={() => setCampaign(false)}>ECOMMERCE</button>
        <button type="button" aria-pressed={campaign} onClick={() => setCampaign(true)}>CAMPAIGN</button>
      </div>
      <figcaption>Illustrative examples from the Shootless archive. Exact product matching is confirmed per brief.</figcaption>
    </figure>
  )
}

export function Showcase({
  id,
  variant,
  index,
  labelColor,
  title,
  copy,
  ctaLabel,
  ctaHref,
  ctaClass,
  stats,
}: {
  id: string
  variant: "forest" | "navy"
  index: string
  labelColor: string
  title: ReactNode
  copy: string
  ctaLabel: string
  ctaHref: string
  ctaClass: string
  stats: { num: string; label: string }[]
}) {
  return (
    <section className={`showcase showcase-${variant}`} id={id}>
      <Reveal>
        <div className="showcase-label" style={{ color: labelColor }}>
          {id === "shootless" ? "A THIRD AXIS CREATIVE VENTURE" : `THIRD AXIS ORIGINALS / VENTURE — ${index}`}
        </div>
        <div className="showcase-grid">
          <div className="showcase-copy">
            {id === "shootless" ? <h2 className="showcase-title showcase-brand-title"><img src="/shootless-family.svg" alt="Shootless Studio" loading="lazy" /></h2> : <h2 className="display showcase-title">{title}</h2>}
            {id === "shootless" ? <><h3 className="shootless-unified-headline">CREATIVE CONTROL.<br/><span>WITHOUT THE SHOOT.</span></h3><p className="showcase-detail">On-model ecommerce and campaign imagery from the product shots you already have. Human creative direction, AI-assisted production and quality review.</p><p className="shootless-unified-problems">LAST-MINUTE PRODUCT? <span>NO MODEL BOOKED?</span></p><p className="showcase-detail">Send us suitable garment photographs and a creative brief. We’ll do the rest. Scope and turnaround are confirmed per project.</p></> : <p>{copy}</p>}
            <div>
              <a className={`btn ${ctaClass}${id === "shootless" ? " shootless-flagship-cta" : ""}`} href={ctaHref} target="_blank" rel="noopener noreferrer">
                {ctaLabel.replace(/\s*↗$/, "")} ↗
              </a>
            </div>
          </div>
          {id === "shootless" && <ShootlessProof />}
          {id === "offset" && (
            <figure className="venture-editorial">
              <img src="/portfolio/the-rail-editorial.webp" alt="OFF SET original graphic clothing hanging on a studio garment rail" loading="lazy" decoding="async" />
            </figure>
          )}
          <div className="showcase-stats">
            {stats.map((s) => (
              <div className="showcase-stat" key={s.num}>
                <div className="showcase-stat-num display" style={{ color: labelColor }}>
                  {s.num}
                </div>
                {s.label && <div className="showcase-stat-label">{s.label}</div>}
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  )
}
