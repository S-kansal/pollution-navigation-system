import './pages.css'

export default function ImpactComparison() {
  return (
    <div className="page">
      <header className="page-header">
        <h1>Impact & Comparison</h1>
        <p>
          Side-by-side comparison of current practice versus cycle-based planning
          with PNS. Relative metrics only.
        </p>
      </header>

      <section className="panel">
        <h2>Current Practice vs With PNS</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Current Practice</th>
              <th>With PNS</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Fixed routes</td>
              <td>Zone-prioritized planning</td>
            </tr>
            <tr>
              <td>Uniform spraying</td>
              <td>Weather-aware blocking</td>
            </tr>
            <tr>
              <td>No weather awareness</td>
              <td>Explicit non-actions</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>Comparison Notes</h2>
        <ul>
          <li>~25% water-intensive actions avoided</li>
          <li>Higher coverage of severe AQI zones</li>
          <li>Fewer deployments in zones blocked by access or weather</li>
        </ul>
      </section>

      <section className="panel">
        <h2>Plain-Language Summary</h2>
        <p>Efficiency gains achieved without adding new infrastructure.</p>
      </section>
    </div>
  )
}
