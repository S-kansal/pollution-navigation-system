import type { BlockCategory, PlanAction, PlanOutput, PlanningInput, ResourceType, ZoneSnapshot } from './types'
import { evaluateEligibility } from './eligibility'
import { getPriorityTriggers, rankZones } from './priority'

const RESOURCE_TYPE_ORDER: ResourceType[] = ['mobile_scrubber', 'water_spray']

const RESOURCE_LABELS: Record<ResourceType, string> = {
  mobile_scrubber: 'Mobile scrubber',
  water_spray: 'Water-spray unit',
}

export function createPlan(input: PlanningInput): PlanOutput {
  const rankedZones = rankZones(input.zones, input.previousIssues)
  const zoneOrder = rankedZones.map((zone) => zone.id)
  const resourceTypes = listResourceTypes(input)

  const executed: PlanAction[] = []
  const blocked: PlanAction[] = []
  const deferred: PlanAction[] = []

  const resourceUsage = resourceTypes.map((resourceType) => {
    const available = countAvailableResources(input, resourceType)
    const plan = planForResourceType({
      input,
      resourceType,
      rankedZones,
      available,
    })
    executed.push(...plan.executed)
    blocked.push(...plan.blocked)
    deferred.push(...plan.deferred)

    return {
      resourceType,
      available,
      used: plan.used,
      unused: Math.max(available - plan.used, 0),
    }
  })

  return {
    cycleId: input.cycleId,
    generatedAt: input.snapshotAt,
    actions: { executed, blocked, deferred },
    summary: { zoneOrder, resourceUsage },
  }
}

function listResourceTypes(input: PlanningInput): ResourceType[] {
  const types = new Set<ResourceType>()
  for (const resource of input.resources) {
    types.add(resource.type)
  }
  for (const hold of input.constraints.resourceTypeHolds) {
    types.add(hold.resourceType)
  }

  return RESOURCE_TYPE_ORDER.filter((type) => types.has(type))
}

function countAvailableResources(input: PlanningInput, resourceType: ResourceType): number {
  const onHold = input.constraints.resourceTypeHolds.some(
    (hold) => hold.resourceType === resourceType,
  )
  if (onHold) return 0

  return input.resources
    .filter((resource) => resource.type === resourceType)
    .filter((resource) => resource.status === 'available')
    .reduce((sum, resource) => sum + resource.count, 0)
}

function planForResourceType(params: {
  input: PlanningInput
  resourceType: ResourceType
  rankedZones: ZoneSnapshot[]
  available: number
}) {
  const { input, resourceType, rankedZones, available } = params
  let remaining = available
  const executed: PlanAction[] = []
  const blocked: PlanAction[] = []
  const deferred: PlanAction[] = []

  for (const zone of rankedZones) {
    const eligibility = evaluateEligibility(zone, resourceType, input)

    if (!eligibility.eligible) {
      if (remaining > 0) {
        blocked.push(
          buildAction(
            zone,
            resourceType,
            'blocked',
            eligibility.hardBlockReason,
            eligibility.blockCategory,
          ),
        )
      }
      continue
    }

    if (remaining > 0) {
      executed.push(
        buildAction(
          zone,
          resourceType,
          'executed',
          buildExecutionReason(zone, resourceType, eligibility.softReason, input.previousIssues),
        ),
      )
      remaining -= 1
      continue
    }

    deferred.push(
      buildAction(
        zone,
        resourceType,
        'deferred',
        buildDeferredReason(available, input.previousIssues?.[zone.id]),
      ),
    )
  }

  return {
    executed,
    blocked,
    deferred,
    used: Math.max(available - remaining, 0),
  }
}

function buildAction(
  zone: ZoneSnapshot,
  resourceType: ResourceType,
  outcome: 'executed' | 'blocked' | 'deferred',
  reason?: string,
  blockCategory?: BlockCategory,
): PlanAction {
  let finalReason = reason || 'No reason provided.'

  if (outcome === 'blocked' && !finalReason.toLowerCase().startsWith('blocked')) {
    finalReason = `Blocked for this cycle: ${finalReason}`
  }

  return {
    zoneId: zone.id,
    zoneName: zone.name,
    resourceType,
    outcome,
    action: `Deploy ${RESOURCE_LABELS[resourceType]}`,
    reason: finalReason,
    blockCategory,
  }
}

function buildExecutionReason(
  zone: ZoneSnapshot,
  resourceType: ResourceType,
  softReason?: string,
  previousIssues?: Record<string, PlanAction['outcome']>,
): string {
  const triggers = getPriorityTriggers(zone, previousIssues)
  const triggerText = triggers.length
    ? triggers.join(' ')
    : 'Zone is within the current planning scope.'

  if (softReason) {
    return `${triggerText} ${RESOURCE_LABELS[resourceType]} selected because ${softReason}`
  }

  return `${triggerText} ${RESOURCE_LABELS[resourceType]} selected for this zone.`
}

function buildDeferredReason(available: number, previousOutcome?: string): string {
  const base =
    'Eligible but not allocated because higher-priority zones consumed available resources.'
  const timing = 'This action can be reconsidered in a later cycle.'

  let reason: string
  if (available === 0) {
    reason = `${base} No units were available in this cycle. ${timing}`
  } else {
    reason = `${base} ${timing}`
  }

  if (previousOutcome === 'deferred') {
    reason += ' Zone was deferred in previous cycle; priority slightly elevated.'
  }

  return reason
}
