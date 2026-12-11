# AirSight Command (React + Vite)

Role-based control tower for the AirSight Noida pilot (Team NorthStar, Sanrakshan '26, IIM Lucknow).
All files sit at the repo root, with no folders, so you can upload them straight to GitHub.

## Run locally
    npm install
    npm run dev       # local dev server
    npm run build     # single-file build in dist/index.html

## Deploy
- **Vercel:** import the GitHub repo. It detects Vite automatically (build: `npm run build`, output: `dist`).
- **Netlify:** build command `npm run build`, publish directory `dist`.

## Files
- App shell, themes, guided demo: `App.jsx`, `main.jsx`, `roles.js`
- Shared state and simulation engine: `AppStore.jsx`
- Data (sourced, assumption and simulated figures, each tagged): `seed.js`
- Components: `ui.jsx`, `charts.jsx`, `NoidaMap.jsx`, `AirBackdrop.jsx` (live themed background), `icons.js`
- Desks: `CommandCenter.jsx`, `ModelMonitor.jsx`, `Simulator.jsx`, `Architecture.jsx`, `FieldApp.jsx`, `DustCrew.jsx`, `WarRoom.jsx`, `SitePortal.jsx`, `Citizen.jsx`, `StateScale.jsx`
- Styles: `app.css`

Simulated readings are illustrative. This is not a live system.
