export type AqiCategory = 'good' | 'moderate' | 'poor' | 'very_poor' | 'severe'
export type AccessLevel = 'open' | 'limited' | 'no_access'
export type WaterSupply = 'normal' | 'constrained'
export type RoadClearance = 'clear' | 'blocked'
export type DominantPollutant = 'pm25' | 'pm10' | 'mixed'
export type WindLevel = 'calm' | 'moderate' | 'strong'
export type TemperatureBand = 'low' | 'normal' | 'high'
export type RainLevel = 'none' | 'light' | 'heavy'

export type ResourceType = 'mobile_scrubber' | 'water_spray'
export type ResourceStatus = 'available' | 'maintenance'

export interface ZoneSnapshot {
  id: string
  name: string
  aqiCategory: AqiCategory
  pm25Level: 'low' | 'moderate' | 'high'
  pm10Level: 'low' | 'moderate' | 'high'
  hotspotRecent: boolean
  incident: string | null
  criticalInfrastructure: boolean
  access: AccessLevel
  roadClearance: RoadClearance
  waterSupply: WaterSupply
  dominantPollutant: DominantPollutant
}

export interface WeatherSnapshot {
  wind: WindLevel
  temperature: TemperatureBand
  rain: RainLevel
}

export interface ResourceSnapshot {
  id: string
  type: ResourceType
  count: number
  status: ResourceStatus
  baseZoneId?: string
}

export interface PlanningConstraints {
  zoneHolds: Array<{ zoneId: string; reason: string }>
  resourceTypeHolds: Array<{ resourceType: ResourceType; reason: string }>
}

export interface PlanningInput {
  cycleId: string
  snapshotAt: string
  zones: ZoneSnapshot[]
  weather: WeatherSnapshot
  resources: ResourceSnapshot[]
  constraints: PlanningConstraints
  previousIssues?: Record<string, ActionOutcome>
}

export type ActionOutcome = 'executed' | 'blocked' | 'deferred'
export type BlockCategory = 'environmental' | 'access' | 'resource'

export interface PlanAction {
  zoneId: string
  zoneName: string
  resourceType: ResourceType
  outcome: ActionOutcome
  action: string
  reason: string
  blockCategory?: BlockCategory
}

export interface ResourceUsageSummary {
  resourceType: ResourceType
  available: number
  used: number
  unused: number
}

export interface PlanOutput {
  cycleId: string
  generatedAt: string
  actions: {
    executed: PlanAction[]
    blocked: PlanAction[]
    deferred: PlanAction[]
  }
  summary: {
    zoneOrder: string[]
    resourceUsage: ResourceUsageSummary[]
  }
}
