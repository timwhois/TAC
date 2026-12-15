import { useEffect, useState } from "react"
import { Reveal } from "../components/Reveal"

const subjects = [
  { value:"Photography / production", label:"Photography / production" },
  { value:"Shootless on-model imaging", label:"Shootless on-model imaging" },
  { value:"3D / CGI", label:"3D / CGI" },
  { value:"Studio systems / sample management", label:"Studio systems / sample management" },
  { value:"Something else", label:"Something else" }
]

const offers = [
  { value:"none", label:"Just the enquiry, thanks", subject:"" },
  { value:"pilot", label:"Request a free 3-image Shootless test on one of my garments", subject:"Shootless on-model imaging" },
  { value:"review", label:"Book a 15-minute studio workflow review", subject:"Studio systems / sample management" },
]
const freeMail = /@(gmail|googlemail|hotmail|outlook|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|gmx|mail)\./i

export function Contact() {
  const [name,setName] = useState("")
  const [email,setEmail] = useState("")
  const [company,setCompany] = useState("")
  const [offer,setOffer] = useState("none")
  const [subject,setSubject] = useState(subjects[0].value)
  const [message,setMessage] = useState("")
  const [status,setStatus] = useState("")
  const [submitted,setSubmitted] = useState(false)
  const [messageTouched,setMessageTouched] = useState(false)
  const [sending,setSending] = useState(false)
  function chooseOffer(value: string) {
    setOffer(value)
    const match = offers.find(o => o.value === value)
    if (match?.subject) setSubject(match.subject)
  }
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement | null)?.closest?.("[data-offer]")
      if (link) { setSubmitted(false); chooseOffer(link.getAttribute("data-offer") || "none") }
    }
    const fromUrl = new URLSearchParams(window.location.search).get("offer")
    if (fromUrl && offers.some(o => o.value === fromUrl)) chooseOffer(fromUrl)
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [])
  const pilotNeedsWorkEmail = offer === "pilot" && freeMail.test(email)
  async function prepare(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (message.trim().length < 10) {
      setMessageTouched(true)
      setStatus("")
      return
    }
    if (pilotNeedsWorkEmail) {
      setStatus("Free garment tests are for brands and retailers, so please use your work email address.")
      return
    }
    setSending(true)
    setStatus("")
    try {
      const response = await fetch("/api/contact", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({site:"thirdaxis",name,email,subject,message:"Company: "+(company.trim()||"Not given")+"\nOffer: "+(offers.find(o=>o.value===offer)?.label||"None")+"\n\n"+message,website:""})})
      if (!response.ok) throw new Error("Delivery unavailable")
      setSubmitted(true)
      setStatus("")
      setName("");setEmail("");setCompany("");setMessage("");setOffer("none")
    } catch {
      setStatus("We couldn't send that just yet. Please email hello@thirdaxis.co.uk directly.")
    } finally { setSending(false) }
  }
  return <section className="section contact" id="contact">
    <div className="eyebrow" style={{color:"var(--brass)"}}>06 // START HERE</div>
    <Reveal><h2 className="display contact-heading">TELL US WHAT YOU'RE WORKING ON.</h2></Reveal>
    <p className="contact-intro">Based in Peterborough, working with brands across the UK. We'll reply within one working day.</p>
    <div className="contact-layout">
      {submitted ? (
        <div id="contact-form" className="contact-success" role="status" aria-live="polite">
          <span className="contact-success-mark" aria-hidden="true">✓</span>
          <h3>THANKS FOR SUBMITTING.</h3>
          <p>Someone will get back to you as soon as possible.</p>
          <button type="button" className="contact-success-again" onClick={() => {setSubmitted(false);setStatus("")}}>SEND ANOTHER MESSAGE ↗</button>
        </div>
      ) : <form id="contact-form" className="contact-form" onSubmit={prepare}>
        <div className="contact-field-row">
          <label>Your name<input required autoComplete="name" maxLength={120} value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" /></label>
          <label>Work email<input required type="email" autoComplete="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.co.uk" aria-describedby="contact-email-note" /><span id="contact-email-note" className="contact-field-validation" role="status" aria-live="polite">{pilotNeedsWorkEmail ? "Free garment tests need a work email address." : ""}</span></label>
        </div>
        <label>Company<input autoComplete="organization" maxLength={120} value={company} onChange={e=>setCompany(e.target.value)} placeholder="Brand or company name" /></label>
        <label>What can we help with?<select value={subject} onChange={e=>setSubject(e.target.value)}>{subjects.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label>Tell us about it<textarea required maxLength={4000} rows={5} value={message} aria-invalid={messageTouched && message.trim().length < 10} aria-describedby="contact-message-validation" onBlur={() => setMessageTouched(true)} onChange={e=>{setMessage(e.target.value);setMessageTouched(true)}} placeholder="A little about your project, timescales, or the problem you're trying to solve…" /><span id="contact-message-validation" className="contact-field-validation" role="status" aria-live="polite">{messageTouched && message.trim().length < 10 ? `Please enter at least 10 characters (${message.trim().length}/10).` : ""}</span></label>
        <fieldset className="contact-offers">
          <legend>Want to start with something specific?</legend>
          {offers.map(o => <label key={o.value} className={offer === o.value ? "is-selected" : ""}><input type="radio" name="offer" value={o.value} checked={offer === o.value} onChange={() => chooseOffer(o.value)} /><span>{o.label}</span></label>)}
          {offer === "pilot" && <p className="contact-offer-help">We'll reply with a link to upload your garment shots and a short brief. One SKU, three images, back within 3 working days.</p>}
        </fieldset>
        <button type="submit" disabled={sending} className="btn btn-primary">{sending ? "SENDING…" : "SEND ENQUIRY ↗"}</button>
        {status && <p className="contact-form-note" role="status">{status}</p>}
      </form>}
      <aside className="contact-aside"><span className="eyebrow">HAVE AN IDEA?</span><a className="display contact-email" href="#contact-form">LET’S MAKE IT HAPPEN. ↗</a><p>Prefer to talk it through? <a href="/book">Book a call ↗</a></p><span className="contact-coords">52.6326° N &nbsp; 0.2864° W · PETERBOROUGH, UK</span></aside>
    </div>
  </section>
}
