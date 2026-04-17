import type {
  BlockCategory,
  PlanningInput,
  ResourceType,
  ZoneSnapshot,
} from './types'

export type SoftPreference = 'preferred' | 'neutral' | 'discouraged'

export interface EligibilityResult {
  eligible: boolean
  hardBlockReason?: string
  blockCategory?: BlockCategory
  softPreference: SoftPreference
  softReason?: string
}

export function evaluateEligibility(
  zone: ZoneSnapshot,
  resourceType: ResourceType,
  input: PlanningInput,
): EligibilityResult {
  const zoneHold = input.constraints.zoneHolds.find(
    (hold) => hold.zoneId === zone.id,
  )
  if (zoneHold) {
    return hardBlock(`Deployment hold: ${zoneHold.reason}.`, 'resource')
  }

  const resourceHold = input.constraints.resourceTypeHolds.find(
    (hold) => hold.resourceType === resourceType,
  )
  if (resourceHold) {
    return hardBlock(`Resource type on hold: ${resourceHold.reason}.`, 'resource')
  }

  if (zone.access === 'no_access') {
    return hardBlock('Zone access is blocked for this cycle.', 'access')
  }

  if (resourceType === 'mobile_scrubber') {
    if (zone.roadClearance === 'blocked') {
      return hardBlock('Road clearance is blocked for mobile scrubbers.', 'access')
    }
    if (input.weather.wind === 'strong') {
      return hardBlock('Wind conditions are unsafe for mobile scrubbers.', 'environmental')
    }
  }

  if (resourceType === 'water_spray') {
    if (zone.waterSupply === 'constrained') {
      return hardBlock('Water supply is constrained for this zone.', 'environmental')
    }
    if (input.weather.temperature === 'low') {
      return hardBlock('Temperature is too low for water-spray units.', 'environmental')
    }
    if (input.weather.rain === 'heavy') {
      return hardBlock('Heavy rain makes water-spray deployment ineffective.', 'environmental')
    }
  }

  return determineSoftPreference(zone, resourceType, input)
}

function determineSoftPreference(
  zone: ZoneSnapshot,
  resourceType: ResourceType,
  input: PlanningInput,
): EligibilityResult {
  const match = pollutantMatchesResource(zone, resourceType)

  if (zone.access === 'limited' && resourceType === 'mobile_scrubber') {
    return soft('discouraged', 'Access is limited for heavy equipment.')
  }

  let softPreference: SoftPreference = 'neutral'
  let softReason: string | undefined

  if (match) {
    softPreference = 'preferred'
    softReason = 'it is suitable for the dominant pollutant.'
  }

  // Weather-based suitability (soft preference for water-spray)
  if (resourceType === 'water_spray') {
    if (input.weather.wind === 'calm') {
      softPreference = 'preferred'
      softReason = 'Calm wind improves water-spray effectiveness.'
    } else if (input.weather.wind === 'strong') {
      softPreference = 'discouraged'
      softReason = 'Strong wind reduces water-spray effectiveness.'
    }
  }

  return soft(softPreference, softReason)
}

function pollutantMatchesResource(
  zone: ZoneSnapshot,
  resourceType: ResourceType,
): boolean {
  if (resourceType === 'mobile_scrubber') {
    return zone.dominantPollutant === 'pm25' || zone.dominantPollutant === 'mixed'
  }

  if (resourceType === 'water_spray') {
    return zone.dominantPollutant === 'pm10' || zone.dominantPollutant === 'mixed'
  }

  return false
}

function hardBlock(reason: string, blockCategory: BlockCategory): EligibilityResult {
  return {
    eligible: false,
    hardBlockReason: reason,
    blockCategory,
    softPreference: 'neutral',
  }
}

function soft(preference: SoftPreference, reason?: string): EligibilityResult {
  return {
    eligible: true,
    softPreference: preference,
    softReason: reason,
  }
}
