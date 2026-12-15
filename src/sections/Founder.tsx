import { Reveal } from "../components/Reveal"

// Founder background is described by environment and scale only.
// Never name former employers here, in alt text or in metadata: they were
// Tim's personal roles, not Third Axis Creative clients.
const PROOF = [
  {
    title: "STUDIO DISCIPLINE",
    copy: "Lighting set-ups, shot lists and sample flow designed the way high-volume studios actually run, so output stays consistent from the first SKU to the five-hundredth.",
  },
  {
    title: "PRODUCT FIDELITY",
    copy: "A footwear and fashion production eye applied to every frame. Fabric, colour and construction checked by a person before anything is delivered.",
  },
  {
    title: "ENGINEERED PROCESS",
    copy: "A motorsport habit of building systems that hold up under pressure, behind our tracking tools, our Shootless pipeline and our turnaround commitments.",
  },
]

export function Founder() {
  return (
    <section className="section founder" id="founder" aria-labelledby="founder-title">
      <Reveal>
        <div className="founder-head">
          <div>
            <div className="eyebrow">01 // WHO'S BEHIND THE WORK</div>
            <h2 className="display founder-title" id="founder-title">BUILT BY SOMEONE WHO'S<br />RUN THE STUDIO FLOOR.</h2>
          </div>
          <div className="founder-intro">
            <p className="founder-lead">Third Axis Creative is a new studio. The experience behind it isn't.</p>
            <p>Our founder, Tim, has worked inside the environments our clients work in: high-volume UK fashion e-commerce studios shooting hundreds of SKUs a week, heritage and luxury footwear production where every stitch line is scrutinised, and championship-level motorsport, where design tolerances are measured in fractions and deadlines don't move.</p>
            <p>That experience shapes how we work.</p>
          </div>
        </div>
      </Reveal>
      <Reveal>
        <div className="founder-proof">
          {PROOF.map((item, i) => (
            <div className="founder-proof-item" key={item.title}>
              <span className="founder-proof-index">0{i + 1}</span>
              <h3 className="display">{item.title}</h3>
              <p>{item.copy}</p>
            </div>
          ))}
        </div>
      </Reveal>
      <Reveal>
        <div className="founder-coop">
          <div>
            <span className="eyebrow">THE CREATIVE CO-OPERATIVE</span>
            <p>For bigger productions, we bring in our network of independent photographers, stylists, retouchers and 3D specialists. That gives you a full crew when you need one, without agency overhead when you don't.</p>
          </div>
          <div className="founder-links">
            <a href="/about">ABOUT TIM &amp; THE STUDIO →</a>
            <a href="/creative-cooperative">THE CO-OPERATIVE →</a>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
