import { useEffect, useRef } from "react"
import { mountPortfolioWall } from "./portfolio-wall.js"
import "./portfolio-wall.css"

export function PortfolioWall() {
  const sectionRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const section = sectionRef.current
    if (section) return mountPortfolioWall(section)
  }, [])
  return (
    <section ref={sectionRef} className="portfolio-wall" id="portfolio" data-brand="thirdaxis" data-manifest="https://hq.thirdaxis.co.uk/api/portfolio/manifest" aria-labelledby="pw-title" hidden>
      <div className="pw-head">
        <p className="pw-kicker">01 // Selected work</p>
        <h2 id="pw-title">The portfolio. <span>In focus.</span></h2>
        <div className="pw-controls" role="group" aria-label="Portfolio filters">
          <button type="button" data-filter="all" aria-pressed="true">All</button>
          <button type="button" data-filter="photography" aria-pressed="false">Photography</button>
          <button type="button" data-filter="ai" aria-pressed="false">AI production</button>
          <label className="pw-category-control">Category <select className="pw-category"><option value="">All categories</option></select></label>
          <button type="button" className="pw-pause">Pause scrolling</button>
        </div>
      </div>
      <div className="pw-window" tabIndex={0} aria-label="Scrollable portfolio images"><div className="pw-track"></div></div>
      <div className="pw-expanded" id="pw-expanded" hidden></div>
      <div className="pw-foot"><button type="button" className="pw-toggle" aria-expanded="false" aria-controls="pw-expanded"><b aria-hidden="true">+</b><span>Explore the portfolio</span></button></div>
      <dialog className="pw-viewer" aria-label="Portfolio image viewer">
        <div className="pw-viewer-panel">
          <button type="button" className="pw-close" aria-label="Close image viewer" autoFocus>×</button>
          <img className="pw-viewer-image" alt="" />
          <div className="pw-viewer-nav">
            <button type="button" className="pw-prev" aria-label="Previous image">←</button>
            <p className="pw-viewer-caption" aria-live="polite"></p>
            <button type="button" className="pw-next" aria-label="Next image">→</button>
          </div>
        </div>
      </dialog>
    </section>
  )
}
