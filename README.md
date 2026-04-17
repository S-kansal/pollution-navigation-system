# Pollution Navigation System

Pollution Navigation System (PNS) is a React + TypeScript planning dashboard for municipal air-pollution response. It turns a fixed cycle snapshot of zone AQI, weather, access constraints, and resource inventory into a transparent deployment plan for mobile scrubbers and water-spray units.

This project is built as a decision-support demo, not a live emergency platform. The interface is intentionally explainable: every recommended, blocked, or deferred action includes a plain-English reason that traces back to explicit rules in the planning engine.

## What The Project Does

PNS models a weekly planning cycle for Delhi municipal operators and answers four practical questions:

- Which zones deserve attention first?
- Which resource type fits each zone best?
- Which deployments should be blocked because they are unsafe or ineffective?
- Which eligible actions must be deferred because higher-priority zones consumed the available inventory?

The app ships with a sample planning scenario and presents it through five dashboard views:

1. `Overview` summarizes AQI pressure, resource usage, severe-zone coverage, blocked actions, and open operator tasks.
2. `City Situation` shows the current city snapshot on a Leaflet map plus a table of AQI, pollutant mix, weather, and access constraints.
3. `Deployment Planner` recalculates the plan as wind, rain, and water-supply conditions change.
4. `Impact & Comparison` explains the operational value of rule-based planning compared with fixed-route manual practice.
5. `System Assumptions` makes the model limits and operating assumptions visible to reviewers.

## Why It Stands Out

- Deterministic planning logic: the same input always produces the same plan.
- Explainable outcomes: each action includes a readable reason, not just a status.
- Constraint-aware deployment: weather, access, road clearance, water supply, and formal holds are respected before allocation.
- Scenario simulation: planners can change wind, rain, and water-supply conditions and immediately see the impact on deployments.
- Clear operator UX: the UI separates city awareness, planning, comparison, and assumptions instead of mixing them into one overloaded screen.

## Current Sample Scenario

The sample dataset in [src/data/sample-input.json](/C:/Users/shiva/Desktop/pollution-navigation-system/src/data/sample-input.json) models cycle `week-06-2026` with three zones:

- `C3` is the highest-priority zone because it has a severe AQI reading and an active industrial plume incident.
- `A1` is very poor for AQI and remains deployable.
- `B2` is inaccessible because the zone has `no_access` and blocked road clearance.

Available inventory for the sample cycle:

- `1` mobile scrubber
- `1` water-spray unit

The generated output in [src/data/sample-output.json](/C:/Users/shiva/Desktop/pollution-navigation-system/src/data/sample-output.json) shows:

- the mobile scrubber executes in `C3`
- the water-spray unit executes in `A1`
- water-spray in `C3` is blocked because water supply is constrained
- the mobile scrubber for `A1` is deferred because the higher-priority zone used the only available unit

## Planning Logic

The planning engine lives in [src/logic](/C:/Users/shiva/Desktop/pollution-navigation-system/src/logic) and is split into small, readable modules.

### 1. Zone Ranking

[src/logic/priority.ts](/C:/Users/shiva/Desktop/pollution-navigation-system/src/logic/priority.ts) ranks zones using this precedence:

1. active incident
2. AQI severity
3. critical infrastructure flag
4. recent hotspot history
5. prior-cycle deferral
6. alphabetical name tie-break

### 2. Eligibility Evaluation

[src/logic/eligibility.ts](/C:/Users/shiva/Desktop/pollution-navigation-system/src/logic/eligibility.ts) applies hard blocks before any allocation happens.

Hard blocks include:

- zone-level deployment holds
- resource-type holds
- no-access zones
- blocked roads for mobile scrubbers
- strong wind for mobile scrubbers
- constrained water supply for water-spray units
- low temperature for water-spray units
- heavy rain for water-spray units

If a deployment is still eligible, the engine assigns a soft preference:

- `preferred` when the resource matches the dominant pollutant
- `preferred` for water spray in calm wind
- `discouraged` for water spray in strong wind
- `discouraged` for mobile scrubbers in limited-access zones

### 3. Allocation

[src/logic/planner.ts](/C:/Users/shiva/Desktop/pollution-navigation-system/src/logic/planner.ts) walks resource type by resource type, then zone by zone in ranked order:

- if a zone is hard-blocked and inventory still exists, the action is marked `blocked`
- if a zone is eligible and inventory remains, the action is marked `executed`
- if a zone is eligible but inventory is exhausted, the action is marked `deferred`

The output includes:

- executed, blocked, and deferred action lists
- final zone priority order
- per-resource usage summary

## Project Structure

```text
pollution-navigation-system/
|-- public/
|-- src/
|   |-- data/
|   |   |-- sample-input.json
|   |   `-- sample-output.json
|   |-- logic/
|   |   |-- eligibility.ts
|   |   |-- planner.ts
|   |   |-- priority.ts
|   |   |-- types.ts
|   |   `-- index.ts
|   |-- pages/
|   |   |-- CitySituation.tsx
|   |   |-- DeploymentPlanner.tsx
|   |   |-- ImpactComparison.tsx
|   |   |-- Overview.tsx
|   |   |-- SystemAssumptions.tsx
|   |   `-- pages.css
|   |-- App.tsx
|   |-- App.css
|   |-- index.css
|   `-- main.tsx
|-- index.html
|-- package.json
|-- tsconfig.app.json
|-- tsconfig.node.json
`-- vite.config.ts
```

## Tech Stack

- React 18
- TypeScript 5
- Vite 7
- React Router 6
- Leaflet + React Leaflet
- ESLint 9

## Local Setup

### Prerequisites

- Node.js 18+
- npm

### Install

```bash
npm install
```

### Run The App

```bash
npm run dev
```

Then open the local Vite URL shown in the terminal.

### Build For Production

```bash
npm run build
```

### Lint

```bash
npm run lint
```

## Validated State

The current codebase was verified successfully with:

- `npm run build`
- `npm run lint`

## Key Files To Read First

- [src/App.tsx](/C:/Users/shiva/Desktop/pollution-navigation-system/src/App.tsx): app shell and route structure
- [src/pages/Overview.tsx](/C:/Users/shiva/Desktop/pollution-navigation-system/src/pages/Overview.tsx): planning-cycle summary view
- [src/pages/CitySituation.tsx](/C:/Users/shiva/Desktop/pollution-navigation-system/src/pages/CitySituation.tsx): AQI snapshot and map
- [src/pages/DeploymentPlanner.tsx](/C:/Users/shiva/Desktop/pollution-navigation-system/src/pages/DeploymentPlanner.tsx): scenario controls and action visualization
- [src/logic/priority.ts](/C:/Users/shiva/Desktop/pollution-navigation-system/src/logic/priority.ts): ranking rules
- [src/logic/eligibility.ts](/C:/Users/shiva/Desktop/pollution-navigation-system/src/logic/eligibility.ts): block and preference rules
- [src/logic/planner.ts](/C:/Users/shiva/Desktop/pollution-navigation-system/src/logic/planner.ts): final plan assembly

## Known Limits

- The project uses static sample data rather than live AQI or weather feeds.
- Map geometry is hardcoded for demo purposes.
- There is no real-time routing, traffic integration, or citizen feedback loop.
- The planner is advisory and does not automate policy approval.

## Future Improvements

- Replace static JSON with live ingestion pipelines.
- Add historical trend views and cycle-over-cycle comparisons.
- Introduce route optimization and travel-time estimation.
- Support a larger resource fleet and more zone types.
- Add tests for ranking, eligibility, and planner outputs.

## Summary

PNS is a thoughtful frontend prototype for pollution-response planning: part dashboard, part simulation tool, and part explainable rules engine. It demonstrates how municipal operations can move from blanket interventions toward auditable, zone-aware, resource-constrained planning.
