import { Reveal } from "../components/Reveal"
import { SampleTrackerDemo } from "./SampleTrackerDemo"

const FLOW = [
  { step: "CHECK-IN", copy: "Scanned on arrival. Owner, drop and shot list attached." },
  { step: "PREP / STEAM", copy: "Status visible to the floor. Nothing sits unseen on a rail." },
  { step: "SET", copy: "Shot-list progress tracked live through the day." },
  { step: "RETOUCH", copy: "Handover logged. Backlog visible by priority." },
  { step: "LIVE", copy: "Confirmed live. Sample returned or released." },
]

const PROCESS = [
  { title: "REVIEW", copy: "A 15-minute call about where samples and time are lost." },
  { title: "MAP", copy: "A stage-by-stage audit of your current workflow." },
  { title: "BUILD", copy: "A tracking system fitted to your team, rails and tools." },
]

export function SampleSystems() {
  return (
    <section className="section" id="systems" aria-labelledby="systems-title">
      <Reveal>
        <div className="section-head">
          <div>
            <div className="eyebrow">05 // BESPOKE STUDIO SYSTEMS</div>
            <h2 className="display section-head-title" id="systems-title">SAMPLE MANAGEMENT,<br />BUILT TO ORDER.</h2>
          </div>
          <p>Off-the-shelf tools expect your studio to fit them. We start with <span className="highlight">how your team actually moves product</span>, then build tracking around that.</p>
        </div>
      </Reveal>
      <Reveal>
        <ol className="systems-flow">
          {FLOW.map((f, i) => (
            <li key={f.step}>
              <span className="systems-flow-index">0{i + 1}</span>
              <strong className="display">{f.step}</strong>
              <p>{f.copy}</p>
            </li>
          ))}
        </ol>
      </Reveal>
      <Reveal><SampleTrackerDemo /></Reveal>
      <Reveal>
        <div className="systems-process">
          {PROCESS.map((p, i) => (
            <div key={p.title}>
              <span className="systems-flow-index">{i + 1}.</span>
              <strong>{p.title}</strong>
              <p>{p.copy}</p>
            </div>
          ))}
          <div className="systems-process-cta">
            <a className="btn btn-primary" href="/book">BOOK A 15-MIN WORKFLOW REVIEW ↗</a>
            <a className="capability-link" href="/work/sample-tracking-system">Read the system spec →</a>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
