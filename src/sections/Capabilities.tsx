import { Reveal } from "../components/Reveal"

const ITEMS = [
  {
    index: "01",
    image: "/portfolio/third-axis-02.webp",
    label: "PRODUCTION MANAGEMENT",
    problem: "Shoot days that overrun, under-crew or lose time to set changes.",
    copy: "Lighting, set prep, crew coordination and on-set running for studio and location shoots.",
    href: "/production-management",
    linkText: "Plan a shoot day",
  },
  {
    index: "02",
    image: "/portfolio/third-axis-10.webp",
    label: "STUDIO WORKFLOW SYSTEMS",
    problem: "Missing samples, manual handovers, and nobody knowing what's shot, retouched or live.",
    copy: "Custom tracking and dashboards built around how your team already works, not a generic platform.",
    href: "/book",
    linkText: "Book a 15-min workflow review",
  },
  {
    index: "03",
    image: "/portfolio/third-axis-08.webp",
    label: "FASHION & PRODUCT PHOTOGRAPHY",
    problem: "Inconsistent imagery across ranges, channels or suppliers.",
    copy: "E-commerce, flat-lay, still-life and campaign photography to a locked visual standard.",
    href: "/fashion-photography",
    linkText: "Request a shoot quote",
  },
  {
    index: "04",
    image: "/portfolio/third-axis-13.webp",
    label: "RETOUCHING & POST-PRODUCTION",
    problem: "Backlogs that delay go-live and drift from brand guidelines.",
    copy: "Clean-up, colour matching, compositing and channel-ready exports at volume.",
    href: "/retouching",
    linkText: "Send a test image",
  },
  {
    index: "05",
    image: "/set-design-concept-reality.jpg",
    label: "3D & CGI RENDERING",
    problem: "Product that isn't sampled yet, or scenes too costly to build physically.",
    copy: "Photoreal 3D product renders and environments for launches, PDPs and campaigns.",
    href: "/3d-product-rendering",
    linkText: "Discuss a render brief",
  },
]

export function Capabilities() {
  return (
    <section className="section" id="services" aria-labelledby="services-title">
      <Reveal>
        <div className="section-head">
          <div>
            <div className="eyebrow">02 // WHAT WE SOLVE</div>
            <h2 className="display section-head-title" id="services-title">FIVE BOTTLENECKS.<br />ONE STUDIO.</h2>
          </div>
          <p>Each service starts with a production problem we've dealt with firsthand.</p>
        </div>
      </Reveal>
      <Reveal>
        <div className="capabilities">
          {ITEMS.map((item) => (
            <div className="capability" key={item.index}>
              <div className="capability-image"><img src={item.image} alt="" loading="lazy" /></div>
              <div className="capability-index">{item.index}</div>
              <h3 className="capability-label">{item.label}</h3>
              <p className="capability-problem"><span>PROBLEM //</span> {item.problem}</p>
              <p>{item.copy}</p>
              <a className="capability-link" href={item.href}>
                {item.linkText} →
              </a>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  )
}
