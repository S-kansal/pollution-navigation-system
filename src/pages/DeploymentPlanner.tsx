import { useState } from 'react'
import { CircleMarker, MapContainer, Marker, TileLayer, Tooltip } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import './pages.css'
import sampleInput from '../data/sample-input.json'
import { createPlan } from '../logic/planner'
import type { PlanningInput, PlanAction, WindLevel, RainLevel, WaterSupply, WeatherSnapshot } from '../logic/types'

const RESOURCE_LABELS: Record<PlanAction['resourceType'], string> = {
  mobile_scrubber: 'Mobile scrubber',
  water_spray: 'Water-spray unit',
}

const OUTCOME_LABELS: Record<PlanAction['outcome'], string> = {
  executed: 'Executed',
  blocked: 'Blocked',
  deferred: 'Deferred',
}

const OUTCOME_COLORS: Record<PlanAction['outcome'], string> = {
  executed: '#1f5c3a',
  blocked: '#6b1f1f',
  deferred: '#6b4a1f',
}

const ZONE_CENTROIDS: Record<string, [number, number]> = {
  A1: [28.605, 77.22],
  B2: [28.695, 77.09],
  C3: [28.515, 77.21],
}

export default function DeploymentPlanner() {
  const [wind, setWind] = useState<WindLevel>(sampleInput.weather.wind as WindLevel)
  const [rain, setRain] = useState<RainLevel>(sampleInput.weather.rain as RainLevel)
  const [waterSupply, setWaterSupply] = useState<WaterSupply>('normal')

  const modifiedInput: PlanningInput = {
    ...(sampleInput as PlanningInput),
    weather: {
      ...(sampleInput.weather as WeatherSnapshot),
      wind,
      rain,
    },
    zones: sampleInput.zones.map((zone) => ({
      ...(zone as PlanningInput['zones'][number]),
      waterSupply,
    })),
  }

  const plan = createPlan(modifiedInput)
  const { executed, blocked, deferred } = plan.actions
  const allActions = [...executed, ...blocked, ...deferred]

  return (
    <div className="page">
      <header className="page-header">
        <h1>Deployment Planner</h1>
        <p>
          System-generated deployment outcomes for the current cycle. Every
          action includes its plain-English reason.
        </p>
      </header>

      <section className="panel">
        <h2>Scenario Controls</h2>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            Wind
            <select value={wind} onChange={(e) => setWind(e.target.value as WindLevel)}>
              <option value="calm">Calm</option>
              <option value="moderate">Moderate</option>
              <option value="strong">Strong</option>
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            Rain
            <select value={rain} onChange={(e) => setRain(e.target.value as RainLevel)}>
              <option value="none">None</option>
              <option value="light">Light</option>
              <option value="heavy">Heavy</option>
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            Water Supply
            <select value={waterSupply} onChange={(e) => setWaterSupply(e.target.value as WaterSupply)}>
              <option value="normal">Normal</option>
              <option value="constrained">Constrained</option>
            </select>
          </label>
        </div>
      </section>

      <section className="panel">
        <h2>Planned Deployment — Current Cycle</h2>
        <div className="map-container">
          <MapContainer
            center={[28.6139, 77.209]}
            zoom={11}
            scrollWheelZoom={false}
            dragging={false}
            doubleClickZoom={false}
            keyboard={false}
            zoomControl={false}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {allActions.map((action) => {
              const position = ZONE_CENTROIDS[action.zoneId]
              if (!position) return null

              return (
                <CircleMarker
                  key={`${action.zoneId}-${action.resourceType}-${action.outcome}`}
                  center={position}
                  radius={10}
                  pathOptions={{
                    color: OUTCOME_COLORS[action.outcome],
                    fillColor: OUTCOME_COLORS[action.outcome],
                    fillOpacity: 0.45,
                    weight: 2,
                  }}
                >
                  <Tooltip sticky>
                    <div>
                      <strong>Zone {action.zoneId}</strong>
                      <div>Resource: {RESOURCE_LABELS[action.resourceType]}</div>
                      <div>Outcome: {OUTCOME_LABELS[action.outcome]}</div>
                      <div>Reason: {truncateReason(action.reason)}</div>
                    </div>
                  </Tooltip>
                </CircleMarker>
              )
            })}
            {plan.summary.zoneOrder.map((zoneId, index) => {
              const position = ZONE_CENTROIDS[zoneId]
              if (!position) return null
              return (
                <Marker
                  key={`priority-${zoneId}`}
                  position={position}
                  icon={L.divIcon({
                    className: 'priority-label',
                    html: `#${index + 1}`,
                    iconSize: [28, 20],
                    iconAnchor: [14, -8],
                  })}
                />
              )
            })}
          </MapContainer>
        </div>
      </section>

      <section className="panel">
        <h2>Executed Actions</h2>
        <ActionList actions={executed} />
      </section>

      <section className="panel">
        <h2>Blocked Actions</h2>
        <ActionList actions={blocked} />
      </section>

      <section className="panel">
        <h2>Deferred Actions</h2>
        <ActionList actions={deferred} />
      </section>
    </div>
  )
}

function ActionList({ actions }: { actions: PlanAction[] }) {
  if (actions.length === 0) {
    return <p>No actions in this category for the current cycle.</p>
  }

  return (
    <div className="action-list">
      {actions.map((action) => (
        <div key={`${action.zoneId}-${action.resourceType}`} className="action-item">
          <div className="action-header">
            <div className="action-title">
              <strong>{action.zoneName}</strong>
              <span
                className={`badge badge--status badge--${action.outcome}`}
                aria-label={`Outcome: ${OUTCOME_LABELS[action.outcome]}`}
              >
                {OUTCOME_LABELS[action.outcome]}
              </span>
            </div>
            <span className="action-resource">{RESOURCE_LABELS[action.resourceType]}</span>
          </div>
          <div className="reason-box">
            <span className="reason-label">Reason</span>
            <span>{action.reason}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

function truncateReason(reason: string, maxLength = 100): string {
  if (reason.length <= maxLength) return reason
  return `${reason.slice(0, maxLength - 1).trimEnd()}…`
}
