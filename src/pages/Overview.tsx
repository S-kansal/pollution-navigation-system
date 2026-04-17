import './pages.css'
import sampleInput from '../data/sample-input.json'
import { createPlan } from '../logic/planner'
import type { PlanningInput } from '../logic/types'

const AQI_ORDER = ['good', 'moderate', 'poor', 'very_poor', 'severe'] as const

const AQI_LABELS: Record<(typeof AQI_ORDER)[number], { label: string; badge: string }> = {
  good: { label: 'Good', badge: 'badge--moderate' },
  moderate: { label: 'Moderate', badge: 'badge--moderate' },
  poor: { label: 'Poor', badge: 'badge--poor' },
  very_poor: { label: 'Very Poor', badge: 'badge--very-poor' },
  severe: { label: 'Severe', badge: 'badge--severe' },
}

export default function Overview() {
  const plan = createPlan(sampleInput as PlanningInput)

  const orderedAqi = [...sampleInput.zones].sort(
    (a, b) =>
      AQI_ORDER.indexOf(a.aqiCategory as (typeof AQI_ORDER)[number]) -
      AQI_ORDER.indexOf(b.aqiCategory as (typeof AQI_ORDER)[number]),
  )
  const medianAqi = (orderedAqi[Math.floor(orderedAqi.length / 2)]?.aqiCategory ??
    'moderate') as (typeof AQI_ORDER)[number]
  const avgAqi = AQI_LABELS[medianAqi]

  const highPriorityCount = sampleInput.zones.filter(
    (zone) => zone.aqiCategory === 'severe' || zone.aqiCategory === 'very_poor',
  ).length
  const deployedCount = plan.actions.executed.length
  const blockedCount = plan.actions.blocked.length

  const severeZones = sampleInput.zones.filter(
    (zone) => zone.aqiCategory === 'severe',
  )
  const severeZoneIds = severeZones.map((zone) => zone.id)
  const coveredCount = severeZoneIds.filter((zoneId) =>
    plan.actions.executed.some((action) => action.zoneId === zoneId),
  ).length
  const totalSevere = severeZones.length
  const coveragePercent =
    totalSevere > 0 ? Math.round((coveredCount / totalSevere) * 100) : 0

  const avoidedCount = plan.actions.blocked.filter(
    (action) => action.blockCategory === 'environmental',
  ).length

  return (
    <div className="page">
      <header className="page-header">
        <h1>Overview</h1>
        <p>
          A cycle-based summary for municipal operators. This page emphasizes the
          current planning window, high-priority zones, and outstanding actions.
        </p>
      </header>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
        }}
      >
        <SummaryCard
          title="Avg AQI Status"
          value={
            <span className={`badge badge--aqi ${avgAqi.badge}`}>{avgAqi.label}</span>
          }
          subtitle="Based on the current zone snapshot."
        />
        <SummaryCard
          title="High Priority Zones"
          value={
            <span style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--aqi-severe)' }}>
              {highPriorityCount}
            </span>
          }
          subtitle="Zones at Severe or Very Poor AQI."
        />
        <SummaryCard
          title="Resources Deployed This Cycle"
          value={
            <span
              style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--status-executed)' }}
            >
              {deployedCount}
            </span>
          }
          subtitle="Executed actions in the current plan."
        />
        <SummaryCard
          title="Actions Blocked"
          value={
            <span
              style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--status-blocked)' }}
            >
              {blockedCount}
            </span>
          }
          subtitle="Blocked due to access or resource limits."
        />
      </div>

      <section className="panel">
        <h2>Resource Utilization</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          {plan.summary.resourceUsage.map((resource) => {
            const percentage = resource.available > 0
              ? Math.round((resource.used / resource.available) * 100)
              : 0
            const label = resource.resourceType === 'mobile_scrubber'
              ? 'Mobile scrubber'
              : 'Water-spray unit'
            return (
              <div
                key={resource.resourceType}
                style={{
                  padding: '0.75rem 1rem',
                  border: '1px solid var(--border)',
                  borderRadius: '6px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.25rem',
                }}
              >
                <strong>{label}</strong>
                <span>Used: {resource.used} / {resource.available} ({percentage}%)</span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="panel">
        <h2>Severe Zone Coverage</h2>
        {totalSevere > 0 ? (
          <div
            style={{
              padding: '0.75rem 1rem',
              border: '1px solid var(--border)',
              borderRadius: '6px',
            }}
          >
            <span>
              Severe Zones Covered: {coveredCount} / {totalSevere} ({coveragePercent}%)
            </span>
          </div>
        ) : (
          <p>No Severe Zones in Current Cycle.</p>
        )}
      </section>

      <section className="panel">
        <h2>Avoided Ineffective Actions</h2>
        {avoidedCount > 0 ? (
          <div
            style={{
              padding: '0.75rem 1rem',
              border: '1px solid var(--border)',
              borderRadius: '6px',
            }}
          >
            <span>Ineffective actions avoided this cycle: {avoidedCount}</span>
            <p style={{ color: 'var(--muted)', marginTop: '0.25rem', fontSize: '0.85rem' }}>
              Blocked due to environmental or resource constraints.
            </p>
          </div>
        ) : (
          <p>No ineffective actions avoided this cycle.</p>
        )}
      </section>

      <section className="panel">
        <h2>System Status — Current Cycle</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span style={{ color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.75rem' }}>
              Status
            </span>
            <span className="badge badge--status badge--executed">Ready for Review</span>
          </div>
          <p>
            <strong>Planning Mode:</strong> Cycle-based, deterministic.
          </p>
          <p>
            <strong>Data Freshness:</strong> All inputs updated within last 24 hours.
          </p>
          <p>
            <strong>Known Gaps:</strong> No real-time routing, no citizen feedback.
          </p>
        </div>
      </section>

      <section className="panel">
        <h2>Current Planning Cycle</h2>
        <p>Cycle: {plan.cycleId}. Status: Draft plan ready for review.</p>
      </section>

      <section className="panel">
        <h2>Top Priority Zones</h2>
        <ul>
          {plan.summary.zoneOrder.slice(0, 3).map((zoneId) => {
            const zone = sampleInput.zones.find((z) => z.id === zoneId)
            if (!zone) return null
            const aqiLabel = AQI_LABELS[zone.aqiCategory as keyof typeof AQI_LABELS]?.label ?? zone.aqiCategory
            return (
              <li key={zoneId}>
                {zone.name}: AQI is {aqiLabel}.
                {zone.incident ? ` ${zone.incident}.` : ''}
                {zone.hotspotRecent ? ' Repeated hotspot flag.' : ''}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="panel">
        <h2>Open Actions</h2>
        <ul>
          {plan.summary.resourceUsage.map((r) => {
            const label = r.resourceType === 'mobile_scrubber' ? 'mobile scrubbers' : 'water-spray units'
            return (
              <li key={r.resourceType}>
                Confirm deployment availability for {label} ({r.available} unit{r.available !== 1 ? 's' : ''}).
              </li>
            )
          })}
          {plan.actions.deferred.length > 0 && (
            <li>
              {plan.actions.deferred.length} action{plan.actions.deferred.length !== 1 ? 's' : ''} deferred — review for next cycle.
            </li>
          )}
          <li>Review previous cycle outcomes before final approval.</li>
        </ul>
      </section>
    </div>
  )
}

function SummaryCard({
  title,
  value,
  subtitle,
}: {
  title: string
  value: React.ReactNode
  subtitle: string
}) {
  return (
    <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <span
        style={{
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          fontSize: '0.75rem',
          color: 'var(--muted)',
          fontWeight: 600,
        }}
      >
        {title}
      </span>
      <div>{value}</div>
      <p style={{ color: 'var(--muted)' }}>{subtitle}</p>
    </div>
  )
}
