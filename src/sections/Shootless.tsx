import { useState } from "react"
import { Reveal } from "../components/Reveal"

const archive = "https://www.shootless.co.uk/images/"

function ShootlessProof() {
  const [campaign, setCampaign] = useState(false)
  return (
    <figure className="shootless-proof">
      <div className="shootless-proof-head"><span>01 / PRODUCT REFERENCES</span><span>02 / ON-MODEL OUTPUT</span></div>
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
      <figcaption>Illustrative examples from the Shootless archive.</figcaption>
    </figure>
  )
}

const PILLARS = [
  { title: "GARMENT FIDELITY", copy: "Print, colour, trims and construction are checked against your source images. Anything that drifts is corrected or re-run, never waved through." },
  { title: "CREATIVE DIRECTION", copy: "Models, poses, styling and environments are art-directed to your brand guidelines, not left to a generic default." },
  { title: "HUMAN QUALITY CONTROL", copy: "Every image is signed off by a person before it reaches you. Revisions are included until the set is approved." },
]

export function PilotOffer() {
  return (
    <aside className="pilot-offer" aria-labelledby="pilot-title">
      <span className="pilot-label">FREE GARMENT TEST</span>
      <h3 className="display" id="pilot-title">TEST US ON ONE OF YOUR GARMENTS.</h3>
      <p>Send one garment's product shots. We'll send back three on-model images, art-directed to your brand, within 3 working days. It's free and there's no commitment. Judge the quality on your own product before spending anything.</p>
      <ul>
        <li>1 SKU · 3 finished images</li>
        <li>Your choice of model direction and setting</li>
        <li>Human QC sign-off on every frame</li>
      </ul>
      <a className="btn pilot-cta" href="#contact" data-offer="pilot">REQUEST MY FREE TEST ↗</a>
      <p className="pilot-small">For UK brands and retailers. Business email required. Test images are for internal evaluation only; a usage licence comes with any paid order. Limited to 4 pilots per month.</p>
    </aside>
  )
}

export function Shootless() {
  return (
    <section className="showcase showcase-forest" id="shootless">
      <Reveal>
        <div className="showcase-label" style={{ color: "var(--orange)" }}>03 // A THIRD AXIS CREATIVE VENTURE</div>
        <div className="showcase-grid">
          <div className="showcase-copy">
            <h2 className="showcase-title showcase-brand-title"><img src="/shootless-family.svg" alt="Shootless Studio" loading="lazy" /></h2>
            <h3 className="shootless-unified-headline">ON-MODEL IMAGERY.<br /><span>WITHOUT THE SHOOT.</span></h3>
            <p className="showcase-detail">Shootless turns your existing garment photography into on-model e-commerce and campaign imagery, so you don't need to book models, crew or a location for every drop.</p>
            <p className="showcase-detail">You send product shots and a brief. We direct the look, produce the images using a human-directed, AI-assisted pipeline, and check every frame for garment accuracy before delivery.</p>
            <p className="shootless-usecases">PDP ON-MODEL SETS · COLOURWAY EXTENSIONS · CAMPAIGN &amp; SOCIAL · PRE-SAMPLE RANGE PREVIEWS</p>
            <div>
              <a className="btn btn-outline-cream shootless-flagship-cta" href="https://www.shootless.co.uk" target="_blank" rel="noopener noreferrer">Explore Shootless Studio ↗</a>
            </div>
          </div>
          <ShootlessProof />
          <div className="showcase-stats shootless-pillars">
            {PILLARS.map((p) => (
              <div className="showcase-stat" key={p.title}>
                <div className="showcase-stat-num display" style={{ color: "var(--orange)" }}>{p.title}</div>
                <div className="showcase-stat-label">{p.copy}</div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
      <Reveal><PilotOffer /></Reveal>
      <p className="shootless-transparency">Shootless images are created with AI-assisted production and human creative direction. Example imagery on this page is illustrative.</p>
    </section>
  )
}
