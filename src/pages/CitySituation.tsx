import { MapContainer, Polygon, TileLayer, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import './pages.css'
import sampleInput from '../data/sample-input.json'
import type { PlanningInput } from '../logic/types'

const input = sampleInput as PlanningInput

const AQI_FORMAT: Record<string, string> = {
  good: 'Good',
  moderate: 'Moderate',
  poor: 'Poor',
  very_poor: 'Very Poor',
  severe: 'Severe',
}

const POLLUTANT_FORMAT: Record<string, string> = {
  pm25: 'PM2.5',
  pm10: 'PM10',
  mixed: 'Mixed',
}

const ACCESS_FORMAT: Record<string, string> = {
  open: 'Open',
  limited: 'Limited',
  no_access: 'No access',
}

const WIND_FORMAT: Record<string, string> = {
  calm: 'Calm',
  moderate: 'Moderate',
  strong: 'Strong',
}

const RAIN_FORMAT: Record<string, string> = {
  none: 'None reported',
  light: 'Light rain',
  heavy: 'Heavy rain',
}

const AQI_COLORS: Record<string, string> = {
  good: '#2f7d32',
  moderate: '#2f7d32',
  poor: '#d6a31d',
  very_poor: '#c75a1f',
  severe: '#8b1e1e',
}

const AQI_BADGE_CLASS: Record<string, string> = {
  Good: 'badge--moderate',
  Moderate: 'badge--moderate',
  Poor: 'badge--poor',
  'Very Poor': 'badge--very-poor',
  Severe: 'badge--severe',
}

/** Polygon coordinates per zone (spatial data not available in input JSON) */
const ZONE_COORDS: Record<string, [number, number][]> = {
  A1: [
    [28.62, 77.2],
    [28.62, 77.24],
    [28.59, 77.24],
    [28.59, 77.2],
  ],
  B2: [
    [28.72, 77.06],
    [28.72, 77.12],
    [28.67, 77.12],
    [28.67, 77.06],
  ],
  C3: [
    [28.54, 77.18],
    [28.54, 77.24],
    [28.49, 77.24],
    [28.49, 77.18],
  ],
}

type ZoneRow = {
  zone: string
  name: string
  aqiCategory: string
  dominantPollutant: string
  windCondition: string
  accessStatus: string
  notes: string
}

const zoneRows: ZoneRow[] = input.zones.map((zone) => ({
  zone: zone.id,
  name: zone.name,
  aqiCategory: AQI_FORMAT[zone.aqiCategory] ?? zone.aqiCategory,
  dominantPollutant: POLLUTANT_FORMAT[zone.dominantPollutant] ?? zone.dominantPollutant,
  windCondition: WIND_FORMAT[input.weather.wind] ?? input.weather.wind,
  accessStatus: ACCESS_FORMAT[zone.access] ?? zone.access,
  notes: zone.incident
    ? `${zone.incident}.`
    : zone.access === 'no_access'
      ? 'Zone access is restricted for this cycle.'
      : zone.roadClearance === 'blocked'
        ? 'Road closure in effect.'
        : '',
}))

const zoneShapes = input.zones
  .filter((zone) => zone.id in ZONE_COORDS)
  .map((zone) => ({
    id: zone.id,
    aqiCategory: AQI_FORMAT[zone.aqiCategory] ?? zone.aqiCategory,
    dominantPollutant: POLLUTANT_FORMAT[zone.dominantPollutant] ?? zone.dominantPollutant,
    color: AQI_COLORS[zone.aqiCategory] ?? '#5b6470',
    coordinates: ZONE_COORDS[zone.id],
  }))

export default function CitySituation() {
  const restrictedZones = input.zones.filter(
    (z) => z.access === 'no_access' || z.roadClearance === 'blocked',
  )
  const waterConstrainedZones = input.zones.filter(
    (z) => z.waterSupply === 'constrained',
  )

  return (
    <div className="page">
      <header className="page-header">
        <h1>City Situation</h1>
        <p>
          Zone-level snapshot of air quality, weather, and operational
          constraints. This page does not recommend actions.
        </p>
      </header>

      <section className="panel">
        <h2>AQI Severity by Zone (Snapshot)</h2>
        <div>
          <p>
            Static map placeholder. AQI severity is shown by zone for the current
            snapshot.
          </p>
          <p>
            <strong>Legend:</strong>{' '}
            <span className="badge badge--aqi badge--moderate">Moderate</span>{' '}
            <span className="badge badge--aqi badge--poor">Poor</span>{' '}
            <span className="badge badge--aqi badge--very-poor">Very Poor</span>{' '}
            <span className="badge badge--aqi badge--severe">Severe</span>
          </p>
          <p>Map shows conditions only. No deployment logic applied.</p>
          <div className="map-container">
            <MapContainer center={[28.6139, 77.209]} zoom={11} scrollWheelZoom>
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {zoneShapes.map((zone) => (
                <Polygon
                  key={zone.id}
                  positions={zone.coordinates}
                  pathOptions={{
                    color: zone.color,
                    fillColor: zone.color,
                    fillOpacity: 0.35,
                    weight: 2,
                  }}
                >
                  <Tooltip sticky>
                    <div>
                      <strong>Zone {zone.id}</strong>
                      <div>AQI: {zone.aqiCategory}</div>
                      <div>Dominant: {zone.dominantPollutant}</div>
                    </div>
                  </Tooltip>
                </Polygon>
              ))}
            </MapContainer>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Zone Status Table</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Zone</th>
              <th>AQI Category</th>
              <th>Dominant Pollutant</th>
              <th>Wind Condition</th>
              <th>Access Status</th>
              <th>Operational Notes</th>
            </tr>
          </thead>
          <tbody>
            {zoneRows.map((row) => (
              <tr key={row.zone}>
                <td>{row.zone}</td>
                <td>
                  <span
                    className={`badge badge--aqi ${AQI_BADGE_CLASS[row.aqiCategory] ?? ''}`}
                  >
                    {row.aqiCategory}
                  </span>
                </td>
                <td>{row.dominantPollutant}</td>
                <td>{row.windCondition}</td>
                <td>{row.accessStatus}</td>
                <td>{row.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>Weather & Constraints</h2>
        <ul>
          <li>Wind conditions: {WIND_FORMAT[input.weather.wind] ?? input.weather.wind}.</li>
          <li>Rain status: {RAIN_FORMAT[input.weather.rain] ?? input.weather.rain} for the cycle snapshot.</li>
          {restrictedZones.map((z) => (
            <li key={`restriction-${z.id}`}>
              Access restrictions: {z.name}
              {z.access === 'no_access' ? ' (no access)' : ''}
              {z.roadClearance === 'blocked' ? ' (road blocked)' : ''}.
            </li>
          ))}
          {waterConstrainedZones.map((z) => (
            <li key={`water-${z.id}`}>Water constraints: {z.name} (supply constrained).</li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <p>
          <strong>Note:</strong> This information is currently available to
          planners, but does not suggest how resources should be deployed.
        </p>
      </section>
    </div>
  )
}
