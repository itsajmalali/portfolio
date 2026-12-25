# Public Portfolio Frontend

React + TypeScript + Vite application for the public portfolio.

## Development

```bash
npm install
npm run dev
```

The frontend is served by Vite at `http://localhost:5173` and reads managed portfolio content from `/api/public/portfolio`.

Set `VITE_API_BASE_URL` only when the backend uses a different origin.

## Build and lint

```bash
npm run build
npm run lint
npm run preview
```

## Data source

Managed content must be loaded from the FastAPI API. Do not add portfolio-specific arrays or fallback records to React components. UI configuration and navigation structure may remain in code.
