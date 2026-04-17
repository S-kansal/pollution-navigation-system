import type { AqiCategory, ActionOutcome, ZoneSnapshot } from './types'

const AQI_ORDER: AqiCategory[] = [
  'severe',
  'very_poor',
  'poor',
  'moderate',
  'good',
]

export function rankZones(
  zones: ZoneSnapshot[],
  previousIssues?: Record<string, ActionOutcome>,
): ZoneSnapshot[] {
  return [...zones].sort((a, b) => compareZonePriority(a, b, previousIssues))
}

export function getPriorityTriggers(
  zone: ZoneSnapshot,
  previousIssues?: Record<string, ActionOutcome>,
): string[] {
  const triggers: string[] = []

  if (zone.incident) {
    triggers.push(`Incident reported: ${zone.incident}.`)
  }

  if (zone.aqiCategory === 'severe' || zone.aqiCategory === 'very_poor') {
    triggers.push(`AQI is ${formatAqi(zone.aqiCategory)}.`)
  }

  if (zone.criticalInfrastructure) {
    triggers.push('Critical infrastructure is within the zone.')
  }

  if (zone.hotspotRecent) {
    triggers.push('Repeated hotspot flag in recent cycles.')
  }

  if (previousIssues?.[zone.id] === 'deferred') {
    triggers.push('Zone was deferred in previous cycle; priority slightly elevated.')
  }

  return triggers
}

function compareZonePriority(
  a: ZoneSnapshot,
  b: ZoneSnapshot,
  previousIssues?: Record<string, ActionOutcome>,
): number {
  const incident = compareBoolean(Boolean(a.incident), Boolean(b.incident))
  if (incident !== 0) return incident

  const aqi = compareByOrder(a.aqiCategory, b.aqiCategory, AQI_ORDER)
  if (aqi !== 0) return aqi

  const critical = compareBoolean(a.criticalInfrastructure, b.criticalInfrastructure)
  if (critical !== 0) return critical

  const hotspot = compareBoolean(a.hotspotRecent, b.hotspotRecent)
  if (hotspot !== 0) return hotspot

  const aDeferred = previousIssues?.[a.id] === 'deferred'
  const bDeferred = previousIssues?.[b.id] === 'deferred'
  const deferral = compareBoolean(aDeferred, bDeferred)
  if (deferral !== 0) return deferral

  return a.name.localeCompare(b.name)
}

function compareBoolean(a: boolean, b: boolean): number {
  if (a === b) return 0
  return a ? -1 : 1
}

function compareByOrder<T>(a: T, b: T, order: T[]): number {
  const aIndex = order.indexOf(a)
  const bIndex = order.indexOf(b)
  if (aIndex === bIndex) return 0
  return aIndex < bIndex ? -1 : 1
}

function formatAqi(aqi: AqiCategory): string {
  switch (aqi) {
    case 'very_poor':
      return 'Very Poor'
    case 'severe':
      return 'Severe'
    case 'poor':
      return 'Poor'
    case 'moderate':
      return 'Moderate'
    case 'good':
      return 'Good'
    default:
      return aqi
  }
}
