# AirSight Command: prototype front end

Role-based control tower for the AirSight Noida pilot (Team NorthStar, Sanrakshan '26).

## Run
npm install
npm run dev      # local dev server
npm run build    # single-file build in dist/index.html

## Structure
- src/store/AppStore.jsx: shared state (alerts, SLA clock, reducer actions)
- src/data/seed.js: sourced figures, assumptions and simulated readings, each tagged
- src/roles.js: role → views map (RBAC); add a stakeholder in one line
- src/components/: Card, Kpi, Tag, Sla, charts, NoidaMap, Mascot (Vaayu)
- src/views/: one file per desk

Simulated readings are illustrative. Not a live system.
