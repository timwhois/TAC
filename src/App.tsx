import { Reveal } from "./components/Reveal"
import { Nav } from "./components/Nav"
import { EditorialCursor } from "./components/EditorialCursor"
import { Capabilities } from "./sections/Capabilities"
import { Contact } from "./sections/Contact"
import { Hero } from "./sections/Hero"
import { PortfolioWall } from "./sections/PortfolioWall"
import { SampleSystems } from "./sections/SampleSystems"
import { SelectedWork } from "./sections/SelectedWork"
import { Showcase } from "./sections/Showcase"
import SERVICES from "./services.json"
import FEATURED from "./featured-projects.json"
import type { CSSProperties, JSX } from "react"

// Featured project cards. Which projects appear, and in what order, comes from
// src/featured-projects.json (the same registry that drives the sitemap and SEO checks).
const FEATURED_CARDS: Record<string, (style?: CSSProperties) => JSX.Element> = {
  "lunette": style => <a href="/work/lunette-case-study" className="featured-card" style={style} aria-label="Explore the Lunette project case study">
            <div className="featured-visual"><iframe src="/work/lunette?embed=dial" title="Animated Lunette moonphase watch" loading="lazy" tabIndex={-1} aria-hidden="true" /></div>
            <div className="featured-info"><span className="eyebrow">01 // INDEPENDENT CONCEPT</span><h3 className="display">LUNETTE.</h3><p>A watch brand built around the passage of time. From 3D product exploration to a working digital moonphase experience.</p><span className="featured-tags">BRAND IDENTITY / 3D / WEB DESIGN</span><span className="featured-link">EXPLORE THE PROJECT <span aria-hidden="true">↗</span></span></div>
          </a>,
  "graphical-evolution": style => <a href="/evolution" className="featured-card" style={style} aria-label="Explore the interactive graphical evolution experiment">
            <div className="featured-visual" style={{background:"#c5ff00",color:"#111",display:"grid",placeItems:"center",minHeight:240,overflow:"hidden"}}><div style={{transform:"rotate(-7deg)",fontFamily:"Bebas Neue, Impact, sans-serif",fontSize:"clamp(42px,7vw,110px)",lineHeight:0.85}}>THINK /<br/>MAKE /<br/>EVOLVE.</div></div>
            <div className="featured-info"><span className="eyebrow">02 // UNDER CONSTRUCTION · OPEN TO EVERYONE</span><h3 className="display">THE STORY OF GRAPHICAL EVOLUTION.</h3><p>Born from the philosophy of Third Axis Creative: creativity should never stand still. A living exploration of design, technology and human curiosity, driven by our ambition to grow alongside the brands we collaborate with. Unfinished by design.</p><span className="featured-tags">GENERATIVE DESIGN / INTERACTION / CREATIVE EXPERIMENT</span><span className="featured-link">ENTER THE EXPERIMENT ↗</span></div>
          </a>,
}
const PUBLISHED = FEATURED.projects.filter(p => p.status === "published").map(p => p.slug)
for (const slug of PUBLISHED) if (!FEATURED_CARDS[slug]) throw new Error(`No homepage card for featured project "${slug}"`)

function App() {
  return (
    <>
      <Nav />
      <EditorialCursor />

      <main>
        <Hero />
        <PortfolioWall />
        <section className="section featured-projects" id="featured-projects" aria-labelledby="featured-title">
          <Reveal><div className="featured-heading">
            <div><div className="eyebrow">THIRD AXIS CREATIVE // CONCEPTS &amp; PROJECTS</div><h2 className="display" id="featured-title">FEATURED PROJECTS.</h2></div>
            <p>Ideas brought to life across identity, design, visualisation and digital experiences.</p>
          </div></Reveal>
          {PUBLISHED.map((slug, i) => <Reveal key={slug}>{FEATURED_CARDS[slug](i ? {marginTop:24} : undefined)}</Reveal>)}
        </section>
        <Showcase
          id="shootless"
          variant="forest"
          index="01"
          labelColor="var(--orange)"
          title="SHOOTLESS."
          copy="Human-directed AI fashion imagery for everyday ecommerce, collections, campaigns and creative variations."
          ctaLabel="Explore Shootless Studio ↗"
          ctaHref="https://www.shootless.co.uk"
          ctaClass="btn-outline-cream"
          stats={[
            { num: "ECOMMERCE", label: "On-model imagery" },
            { num: "CAMPAIGNS", label: "Creative concepts" },
            { num: "FLEXIBILITY", label: "More content options" },
          ]}
        />
        <Capabilities />
        <section className="section" id="cooperative" style={{background:"#082821",color:"#f2f0eb",paddingTop:"6rem",paddingBottom:"6rem"}}>
          <div className="eyebrow" style={{color:"#74d9a5"}}>THIRD AXIS CREATIVE // COLLABORATION</div>
          <h2 className="display" style={{fontSize:"clamp(4rem,10vw,10rem)",margin:"1.5rem 0"}}>BETTER WORK.<br/><span style={{color:"#74d9a5"}}>TOGETHER.</span></h2>
          <p style={{fontSize:"clamp(1rem,2vw,1.35rem)",lineHeight:1.6,maxWidth:750}}>Introducing The Creative Co-operative — a growing network of independent creatives and specialists. More skills, more possibilities, one shared ambition to make great work.</p>
          <a href="/creative-cooperative" style={{display:"inline-block",marginTop:24,padding:"16px 24px",background:"#74d9a5",color:"#082821",fontWeight:700,fontSize:13,letterSpacing:".08em"}}>EXPLORE THE CO-OPERATIVE ↗</a>
        </section>
        <SelectedWork />

        <SampleSystems />

        <Showcase
          id="offset"
          variant="navy"
          index="02"
          labelColor="#4169FF"
          title={<>OFF SET&nbsp;<span style={{color:"#4169FF"}}>≠</span></>}
          copy="DIFFERENT BY DESIGN. OFF SET is our independent apparel and graphic streetwear label — original pieces made for people who see things differently. Not made to match."
          ctaLabel="Explore OFF SET ↗"
          ctaHref="https://shop.thirdaxis.co.uk"
          ctaClass="btn-outline-navy"
          stats={[
            { num: "HOODIES", label: "" },
            { num: "TEES", label: "" },
            { num: "ACCESSORIES", label: "" },
          ]}
        />

        <Contact />
      </main>

      <footer className="footer">
        <nav className="footer-services" aria-label="Services">
          {SERVICES.map((svc) => (
            <a href={`/${svc.slug}`} key={svc.slug}>
              {svc.nav}
            </a>
          ))}
        </nav>
        <p className="company-details">Third Axis Creative Ltd · Registered in England and Wales No. 17608486 · Registered office: 82a James Carter Road, Mildenhall, United Kingdom, IP28 7DE</p>
        <div className="footer-row">
          <span>© 2026 THIRD AXIS CREATIVE · PETERBOROUGH, UK · INDEPENDENT CREATIVE PRODUCTION & TECHNOLOGY</span>
          <div className="footer-links">
            <a href="https://www.shootless.co.uk" target="_blank" rel="noopener noreferrer">
              SHOOTLESS
            </a>
            <a href="https://shop.thirdaxis.co.uk" target="_blank" rel="noopener noreferrer">
              OFF SET <span style={{color:"#4169FF"}}>≠</span>
            </a>
            <a href="https://www.instagram.com/thisisthirdaxis/" target="_blank" rel="noopener noreferrer">
              INSTAGRAM
            </a>
            <a href="https://www.linkedin.com/company/third-axis-creative/" target="_blank" rel="noopener noreferrer">
              LINKEDIN
            </a>
            <a href="/dictionary.html">DICTIONARY</a>\n            <a href="/creative-cooperative">THE CO-OPERATIVE</a>
            <a href="/about">ABOUT</a>
            <a href="/#contact">GET IN TOUCH</a>
          </div>
        </div>
      </footer>
    </>
  )
}

export default App
