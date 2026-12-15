import { useState } from "react"

// Self-contained demo: sample data only, no network calls, safe to prerender.
const STAGES = ["CHECK-IN", "PREP / STEAM", "SET", "RETOUCH", "LIVE"] as const
const IDLE_AFTER = 3 // simulated hours without a scan before a sample is flagged

type Sample = { sku: string; name: string; stage: number; lastScan: number }

const START: Sample[] = [
  { sku: "TA-1042", name: "Boxy tee · Ecru", stage: 0, lastScan: 0 },
  { sku: "TA-1043", name: "Boxy tee · Black", stage: 1, lastScan: 0 },
  { sku: "TA-2210", name: "Wide-leg trouser · Stone", stage: 2, lastScan: 0 },
  { sku: "TA-3105", name: "Leather loafer · Tan", stage: 0, lastScan: 0 },
  { sku: "TA-4401", name: "Knit vest · Navy", stage: 3, lastScan: 0 },
  { sku: "TA-5120", name: "Overshirt · Olive", stage: 1, lastScan: 0 },
]

export function SampleTrackerDemo() {
  const [samples, setSamples] = useState<Sample[]>(START)
  const [clock, setClock] = useState(1)
  const [log, setLog] = useState("Scan a sample to move it to its next stage.")

  function scan(sku: string) {
    const target = samples.find((s) => s.sku === sku)
    if (!target || target.stage >= STAGES.length - 1) return
    const next = target.stage + 1
    setSamples(samples.map((s) => (s.sku === sku ? { ...s, stage: next, lastScan: clock } : s)))
    setLog(`${String(clock).padStart(2, "0")}:00 · ${sku} scanned → ${STAGES[next]}`)
    setClock(clock + 1)
  }

  function reset() {
    setSamples(START)
    setClock(1)
    setLog("Demo reset. Scan a sample to move it to its next stage.")
  }

  const idle = (s: Sample) => s.stage < STAGES.length - 1 && clock - s.lastScan > IDLE_AFTER
  const live = samples.filter((s) => s.stage === STAGES.length - 1).length
  const flagged = samples.filter(idle).length

  return (
    <div className="tracker-demo" id="systems-demo">
      <div className="tracker-top">
        <span className="tracker-badge">INTERACTIVE DEMO · SAMPLE DATA</span>
        <div className="tracker-stats" aria-live="polite">
          <span><b>{samples.length}</b> SAMPLES</span>
          <span><b>{live}</b> LIVE</span>
          <span className={flagged ? "tracker-warn" : ""}><b>{flagged}</b> IDLE</span>
          <span>STUDIO CLOCK <b>{String(clock).padStart(2, "0")}:00</b></span>
        </div>
      </div>
      <p className="tracker-swipe">SWIPE TO SEE ALL FIVE STAGES →</p>
      <div className="tracker-board">
        {STAGES.map((stage, i) => (
          <div className="tracker-col" key={stage}>
            <div className="tracker-col-head"><span>0{i + 1}</span> {stage}</div>
            {samples.filter((s) => s.stage === i).map((s) => (
              <div className={`tracker-card${idle(s) ? " is-idle" : ""}${i === STAGES.length - 1 ? " is-live" : ""}`} key={s.sku}>
                <span className="tracker-sku">{s.sku}</span>
                <span className="tracker-name">{s.name}</span>
                {idle(s) && <span className="tracker-flag">IDLE {clock - s.lastScan}H</span>}
                {i < STAGES.length - 1 ? (
                  <button type="button" onClick={() => scan(s.sku)} aria-label={`Scan ${s.sku} to ${STAGES[i + 1]}`}>SCAN →</button>
                ) : (
                  <span className="tracker-done">✓ LIVE</span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="tracker-foot">
        <span className="tracker-log" role="status">{log}</span>
        <button type="button" className="tracker-reset" onClick={reset}>RESET DEMO</button>
      </div>
    </div>
  )
}
