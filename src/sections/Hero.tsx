import { useEffect, useState } from "react"


// The hero reads the same public, site-scoped HQ manifest as the portfolio wall.
// No stale fallback: an image removed in HQ must not reappear in the hero.
type HeroVariant = { url: string; width: number; height: number }
type HeroItem = { id: string; category: string; variants: HeroVariant[]; ratio: number }
type HeroTile = { id: string; src: string; srcSet: string; slot: number }

const heroSlots = [0.85, 1.45, 1.55, 1.05, 1.4, 0.8, 1.6, 1.35, 1.0, 1.45]

function shuffled<T>(values: T[]): T[] {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function selectHeroTiles(data: unknown): HeroTile[] {
  if (!data || typeof data !== "object" || !("version" in data) || data.version !== 1 || !("items" in data) || !Array.isArray(data.items)) return []
  const seen = new Set<string>()
  const items: HeroItem[] = []
  for (const item of data.items) {
    if (!item || typeof item.id !== "string" || seen.has(item.id) ||
        !["photography", "ai", "creative", "manual"].includes(item.kind) ||
        item.visible === false || item.published === false || !Array.isArray(item.variants)) continue
    const variants: HeroVariant[] = item.variants.filter((v: HeroVariant) => {
      if (!v || !Number.isInteger(v.width) || !Number.isInteger(v.height) || v.width <= 0 || v.height <= 0 || typeof v.url !== "string") return false
      try { return new URL(v.url).protocol === "https:" } catch { return false }
    }).sort((a: HeroVariant, b: HeroVariant) => a.width - b.width)
    if (!variants.length) continue
    seen.add(item.id)
    const largest = variants[variants.length - 1]
    items.push({ id: item.id, category: typeof item.category === "string" && item.category.trim() ? item.category.trim().toLowerCase() : item.kind, variants, ratio: largest.width / largest.height })
  }
  const pool = shuffled(items)
  const usedCategories = new Map<string, number>()
  const tiles: HeroTile[] = []
  // Fill distinct frame shapes while balancing category diversity. No duplicated images.
  for (const [slot, ratio] of heroSlots.entries()) {
    if (!pool.length) break
    pool.sort((a,b) => (usedCategories.get(a.category) || 0) - (usedCategories.get(b.category) || 0) ||
      Math.abs(Math.log(a.ratio / ratio)) - Math.abs(Math.log(b.ratio / ratio)))
    // Choose from the best few rather than making the same aspect-ratio match every refresh.
    const bestCount = usedCategories.get(pool[0].category) || 0
    const candidates = pool.filter(item => (usedCategories.get(item.category) || 0) === bestCount).slice(0, 4)
    const item = candidates[Math.floor(Math.random() * candidates.length)]
    pool.splice(pool.indexOf(item), 1)
    usedCategories.set(item.category, bestCount + 1)
    const usable = item.variants.filter(v => v.width <= 960)
    const variants = usable.length ? usable : [item.variants[0]]
    tiles.push({ id: item.id, slot, src: variants[0].url, srcSet: variants.map(v => v.url + " " + v.width + "w").join(", ") })
  }
  return tiles
}

function HeroMosaic() {
  const [tiles, setTiles] = useState<HeroTile[]>([])
  useEffect(() => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 12000)
    fetch("https://hq.thirdaxis.co.uk/api/portfolio/manifest?site=ta", { credentials: "omit", cache: "no-store", signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error("Portfolio unavailable")
        return response.json()
      })
      .then(data => { if (!controller.signal.aborted) setTiles(selectHeroTiles(data)) })
      .catch(() => { /* Keep the clean dark hero if the live feed is unavailable. */ })
      .finally(() => window.clearTimeout(timeout))
    return () => { controller.abort(); window.clearTimeout(timeout) }
  }, [])
  return (
    <div className="axis-hero-mosaic" aria-hidden="true">
      {tiles.map(tile => (
        <div className={"axis-hero-tile axis-hero-tile-" + tile.slot} key={tile.id}>
          <img src={tile.src} srcSet={tile.srcSet} sizes="(max-width: 700px) 170px, (max-width: 1400px) 330px, 480px" alt="" decoding="async" onError={e => { e.currentTarget.parentElement?.setAttribute("hidden", "") }} />
        </div>
      ))}
    </div>
  )
}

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
        <HeroMosaic />
        

        <div className="axis-film-panel axis-film-panel-one">
          <div className="axis-film-kicker"><span className="axis-film-dot" /> IDEAS MADE REAL. </div>
          <h1>CREATIVE THINKING.<br /><em>TECHNICAL EXECUTION.</em></h1>
          <p>We help brands, photography studios and creative teams create better content, streamline production and solve technical challenges. From commercial photography and production management to 3D, AI and bespoke studio systems — creative expertise grounded in real-world experience.</p>
          <div className="axis-film-actions"><a href="#services">EXPLORE OUR SERVICES <span>↗</span></a><a href="#contact">DISCUSS A PROJECT <span>↗</span></a><a className="axis-shootless-shortcut" href="#shootless">DISCOVER SHOOTLESS <span aria-hidden="true">↗</span></a></div>
          <a className="axis-scroll-cue" href="#services" aria-label="Scroll to explore services"><span>SCROLL TO EXPLORE</span><span aria-hidden="true">↓</span></a>
        </div>

        <div className="axis-film-bottom"><span>THINK / MAKE / EVOLVE</span><span>SCROLL TO EXPLORE ↓</span><span>01 / 01</span></div>
      </div>
    </section>
  )
}
