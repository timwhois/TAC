import { useEffect, type ReactNode } from "react"

/* Opening-hero service strip: small line symbols for the core disciplines.
   Icons are 24px-grid strokes drawn in currentColor so CSS controls colour. */
const HERO_SERVICES: { label: string; href: string; icon: ReactNode }[] = [
  {
    label: "Photography",
    href: "/fashion-photography",
    icon: (
      <>
        <path d="M4 7.5h3.2l1.6-2.3h6.4l1.6 2.3H20a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z" />
        <circle cx="12" cy="13" r="3.4" />
      </>
    ),
  },
  {
    label: "Retouching",
    href: "/retouching",
    icon: (
      <>
        <path d="M19.2 3.6a1.9 1.9 0 0 1 2.7 2.7l-9.1 9.1-2.7-2.7z" />
        <path d="M10.1 12.7c-2.1-.3-4 1.2-4.2 3.3-.1 1.4-.9 2.4-2.4 2.9 2.4 1.4 6.6 1.2 7.9-1.6.4-.9.5-1.8.4-2.4" />
      </>
    ),
  },
  {
    label: "CGI / 3D",
    href: "/3d-product-rendering",
    icon: (
      <>
        <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
        <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
      </>
    ),
  },
  {
    label: "AI Imagery",
    href: "#shootless",
    icon: (
      <>
        <path d="M10.5 3.5l1.7 4.8 4.8 1.7-4.8 1.7-1.7 4.8-1.7-4.8L4 10l4.8-1.7z" />
        <path d="M18 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />
      </>
    ),
  },
  {
    label: "Production",
    href: "/production-management",
    icon: (
      <>
        <path d="M3.5 10h17v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z" />
        <path d="M3.5 10L3 7.3a1 1 0 0 1 .8-1.2l14.5-2.6a1 1 0 0 1 1.2.8l.5 2.7z" />
        <path d="M8.6 5.2l1.9 3.6M13.5 4.3l1.9 3.6" />
      </>
    ),
  },
]

export function Hero() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const chapters: HTMLElement[] = []
    if (!("IntersectionObserver" in window)) return
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("axis-chapter-visible")
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" })
    chapters.forEach((chapter) => {
      chapter.classList.add("axis-chapter-animate")
      observer.observe(chapter)
    })
    return () => observer.disconnect()
  }, [])

  return (
    <section className="axis-film" id="top" aria-label="Third Axis Creative introduction">
      <div className="axis-film-sticky">
        <div className="axis-film-grid" aria-hidden="true" />
        

        <div className="axis-film-panel axis-film-panel-one">
          <div className="axis-film-kicker"><span className="axis-film-dot" /> IDEAS MADE REAL. </div>
          <h1>CREATIVE THINKING.<br /><em>TECHNICAL EXECUTION.</em></h1>
          <p>We help brands, photography studios and creative teams create better content, streamline production and solve technical challenges. From commercial photography and production management to 3D, AI and bespoke studio systems — creative expertise grounded in real-world experience.</p>
          <ul className="axis-hero-services" aria-label="What we do">
            {HERO_SERVICES.map((svc) => (
              <li key={svc.label}>
                <a href={svc.href}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{svc.icon}</svg>
                  <span>{svc.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="axis-film-actions"><a href="#services">EXPLORE OUR SERVICES <span>↗</span></a><a href="#contact">DISCUSS A PROJECT <span>↗</span></a></div>
          <a className="axis-scroll-cue" href="#services" aria-label="Scroll to explore services"><span>SCROLL TO EXPLORE</span><span aria-hidden="true">↓</span></a>
        </div>

        <div className="axis-film-bottom"><span>THINK / MAKE / EVOLVE</span><span>SCROLL TO EXPLORE ↓</span><span>01 / 01</span></div>
      </div>
    </section>
  )
}
