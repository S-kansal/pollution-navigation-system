import { NavLink, Route, Routes } from 'react-router-dom'
import './App.css'
import CitySituation from './pages/CitySituation'
import DeploymentPlanner from './pages/DeploymentPlanner'
import ImpactComparison from './pages/ImpactComparison'
import Overview from './pages/Overview'
import SystemAssumptions from './pages/SystemAssumptions'
import sampleInput from './data/sample-input.json'

function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="app-eyebrow">Pollution Navigation System (PNS)</p>
          <h1>Delhi Municipal Planning Dashboard</h1>
        </div>
        <div className="app-cycle">
          <span>Current Cycle</span>
          <strong>{sampleInput.cycleId}</strong>
        </div>
      </header>

      <nav className="app-nav">
        <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
          Overview
        </NavLink>
        <NavLink
          to="/city-situation"
          className={({ isActive }) => (isActive ? 'active' : '')}
        >
          City Situation
        </NavLink>
        <NavLink
          to="/deployment-planner"
          className={({ isActive }) => (isActive ? 'active' : '')}
        >
          Deployment Planner
        </NavLink>
        <NavLink
          to="/impact-comparison"
          className={({ isActive }) => (isActive ? 'active' : '')}
        >
          Impact &amp; Comparison
        </NavLink>
        <NavLink
          to="/system-assumptions"
          className={({ isActive }) => (isActive ? 'active' : '')}
        >
          System Assumptions
        </NavLink>
      </nav>

      <main className="app-content">
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/city-situation" element={<CitySituation />} />
          <Route path="/deployment-planner" element={<DeploymentPlanner />} />
          <Route path="/impact-comparison" element={<ImpactComparison />} />
          <Route path="/system-assumptions" element={<SystemAssumptions />} />
          <Route
            path="*"
            element={
              <div className="page">
                <header className="page-header">
                  <h1>Page Not Found</h1>
                  <p>Use the navigation to return to a planning section.</p>
                </header>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  )
}

export default App
