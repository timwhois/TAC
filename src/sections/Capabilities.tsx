import { Reveal } from "../components/Reveal"

const ITEMS = [
  {
    index: "01",
    image: "/portfolio/third-axis-02.webp",
    alt: "Production crew setting up lights and camera on a working photographic studio set",
    label: "I NEED HELP RUNNING MY PRODUCTION",
    href: "/production-management",
    linkText: "Production management",
    copy: "Experienced freelance lighting, set preparation, production planning and technical on-set support to help shoots run smoothly.",
  },
  {
    index: "02",
    image: "/portfolio/third-axis-10.webp",
    alt: "Studio coordinator using a sample tracking screen with rails of garments and a shoot in the background",
    label: "I WANT TO IMPROVE MY STUDIO WORKFLOW",
    href: "/ai-workflow-automation",
    linkText: "AI & workflow automation",
    copy: "Review fragmented sample and scheduling processes, then develop tracking, dashboards and automation that improve visibility and reduce manual handovers.",
  },
  {
    index: "03",
    image: "/portfolio/third-axis-08.webp",
    alt: "Model in a long grey wool coat photographed in a concrete architectural stairwell",
    label: "I NEED CREATIVE CONTENT",
    href: "/fashion-photography",
    linkText: "Fashion & product photography",
    copy: "Fashion, product and campaign photography shaped around the brief, lighting, styling and final commercial use.",
  },
  {
    index: "04",
    image: "/portfolio/third-axis-13.webp",
    alt: "Brushed-metal cylindrical product rendered on a dark studio floor with softbox lighting",
    label: "I NEED MY IMAGES FINISHED",
    href: "/retouching",
    linkText: "Retouching & post-production",
    copy: "Commercial fashion, ecommerce and product retouching, from natural refinement to colour consistency and campaign finishing.",
  },
  {
    index: "05",
    image: "/set-design-concept-reality.jpg",
    alt: "Studio set transitioning from physical build to dimensioned 3D blueprint",
    label: "I WANT TO EXPLORE NEW PRODUCTION METHODS",
    href: "/3d-product-rendering",
    linkText: "3D & CGI rendering",
    copy: "Visualise sets, products and environments that would be difficult, costly or impractical to build or shoot traditionally.",
  },
]

export function Capabilities() {
  return (
    <section className="section" id="services">
      <h2 className="sr-only">What Third Axis Creative does: production, AI and workflow automation, photography and 3D</h2>
      <Reveal>
        <div className="capabilities">
          {ITEMS.map((item) => (
            <div className="capability" key={item.index}>
              <div className="capability-image"><img src={item.image} alt={item.alt} loading="lazy" /></div><div className="capability-index">{item.index}</div>
              <h3 className="capability-label">{item.label}</h3>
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
