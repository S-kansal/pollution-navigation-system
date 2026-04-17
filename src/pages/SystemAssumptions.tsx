import './pages.css'

export default function SystemAssumptions() {
  return (
    <div className="page">
      <header className="page-header">
        <h1>System Assumptions</h1>
        <p>
          Static rules, data freshness, and model limits. These are explicit and
          reviewable by operators.
        </p>
      </header>

      <section className="panel">
        <h2>Static Assumptions</h2>
        <ul>
          <li>Impact factors are fixed per resource type for the cycle.</li>
          <li>High-risk threshold: AQI &gt; 250 for prioritization.</li>
          <li>Maximum deployment radius: 6 km per unit per cycle.</li>
        </ul>
      </section>

      <section className="panel">
        <h2>Data Freshness</h2>
        <ul>
          <li>AQI snapshot: updated daily at 06:00.</li>
          <li>Weather snapshot: updated daily at 05:00.</li>
          <li>Resource inventory: updated manually by operations.</li>
        </ul>
      </section>

      <section className="panel">
        <h2>Known Limits</h2>
        <ul>
          <li>No real-time routing or citizen feedback loops.</li>
          <li>No automated policy recommendations.</li>
          <li>Plans are advisory and require human approval.</li>
        </ul>
      </section>
    </div>
  )
}
