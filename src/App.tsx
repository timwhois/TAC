import { Nav } from "./components/Nav"
import { EditorialCursor } from "./components/EditorialCursor"
import { CaseStudies } from "./sections/CaseStudies"
import { Capabilities } from "./sections/Capabilities"
import { Contact } from "./sections/Contact"
import { Founder } from "./sections/Founder"
import { Hero } from "./sections/Hero"
import { PortfolioWall } from "./sections/PortfolioWall"
import { SampleSystems } from "./sections/SampleSystems"
import { Shootless } from "./sections/Shootless"
import SERVICES from "./services.json"

function App() {
  return (
    <>
      <Nav />
      <EditorialCursor />

      <main>
        <Hero />
        <PortfolioWall />
        <Founder />
        <Capabilities />
        <Shootless />
        <CaseStudies />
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
            <a href="/creative-cooperative">THE CO-OPERATIVE</a>
            <a href="/lab">THE LAB</a>
            <a href="/about">ABOUT</a>
            <a href="/#contact">GET IN TOUCH</a>
          </div>
        </div>
      </footer>
    </>
  )
}

export default App
