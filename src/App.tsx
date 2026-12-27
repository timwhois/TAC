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
          <Reveal><a id="offset" href="/work/offset-case-study" className="featured-card" aria-label="Explore the Off Set live apparel brand case study">
            <div className="featured-visual" style={{background:"#0A0A0C"}}><img src="/portfolio/the-rail-editorial.webp" alt="Off Set original graphic clothing on a studio garment rail" loading="lazy" decoding="async" style={{display:"block",width:"100%",height:"100%",objectFit:"cover",position:"absolute",inset:0}} /></div>
            <div className="featured-info"><span className="eyebrow" style={{color:"#5B8CFF"}}>01 // LIVE OWN BRAND</span><h3 className="display">OFF SET <span style={{color:"#5B8CFF"}}>≠</span></h3><p>Different by design. An independent graphic apparel brand for the people behind the image, developed from the initial identity through to a live ecommerce store.</p><span className="featured-tags">BRAND STRATEGY / GRAPHIC DESIGN / ART DIRECTION / ECOMMERCE</span><span className="featured-link" style={{color:"#5B8CFF"}}>EXPLORE THE PROJECT <span aria-hidden="true">↗</span></span></div>
          </a></Reveal>
          <Reveal><a href="/work/lunette-case-study" className="featured-card" style={{marginTop:24}} aria-label="Explore the Lunette project case study">
            <div className="featured-visual"><iframe src="/work/lunette?embed=dial" title="Animated Lunette moonphase watch" loading="lazy" tabIndex={-1} aria-hidden="true" /></div>
            <div className="featured-info"><span className="eyebrow">02 // INDEPENDENT CONCEPT</span><h3 className="display">LUNETTE.</h3><p>A watch brand built around the passage of time. From 3D product exploration to a working digital moonphase experience.</p><span className="featured-tags">BRAND IDENTITY / 3D / WEB DESIGN</span><span className="featured-link">EXPLORE THE PROJECT <span aria-hidden="true">↗</span></span></div>
          </a></Reveal>
          <Reveal><a href="/evolution" className="featured-card" style={{marginTop:24}} aria-label="Explore the interactive graphical evolution experiment">
            <div className="featured-visual" style={{background:"#c5ff00",color:"#111",display:"grid",placeItems:"center",minHeight:240,overflow:"hidden"}}><div style={{transform:"rotate(-7deg)",fontFamily:"Bebas Neue, Impact, sans-serif",fontSize:"clamp(42px,7vw,110px)",lineHeight:0.85}}>THINK /<br/>MAKE /<br/>EVOLVE.</div></div>
            <div className="featured-info"><span className="eyebrow">03 // UNDER CONSTRUCTION · OPEN TO EVERYONE</span><h3 className="display">THE STORY OF GRAPHICAL EVOLUTION.</h3><p>Born from the philosophy of Third Axis Creative: creativity should never stand still. A living exploration of design, technology and human curiosity, driven by our ambition to grow alongside the brands we collaborate with. Unfinished by design.</p><span className="featured-tags">GENERATIVE DESIGN / INTERACTION / CREATIVE EXPERIMENT</span><span className="featured-link">ENTER THE EXPERIMENT ↗</span></div>
          </a></Reveal>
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
            <a href="/dictionary.html">DICTIONARY</a>
            <a href="/journal">JOURNAL</a>
            <a href="/creative-cooperative">THE CO-OPERATIVE</a>
            <a href="/about">ABOUT</a>
            <a href="/#contact">GET IN TOUCH</a>
          </div>
        </div>
      </footer>
    </>
  )
}

export default App
