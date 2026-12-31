# CLAUDE.md - Guidelines for Salt-AMT Calculator

## Environment & Commands

### Frontend (Next.js + Mantine)
- Install: `cd frontend && bun install --frozen-lockfile`
- Dev server: `cd frontend && bun run dev`
- Build: `cd frontend && bun run build`
- Tests: `cd frontend && bun run test`
- Lint: `cd frontend && bun run lint`

### API (Modal + Python)
- Deploy: `cd api && unset MODAL_TOKEN_ID MODAL_TOKEN_SECRET && modal deploy modal_app.py`
- API base: `https://policyengine--salt-amt-api-{endpoint}.modal.run`

### Deployment
- Frontend: Vercel (configured via `vercel.json` at repo root)
- API: Modal (workspace: `policyengine`)

## Project Architecture
- **frontend/**: Next.js app with Mantine UI, Recharts, Zustand
  - `src/components/NationwideImpacts.tsx`: The page's main column
  - `src/components/charts/`: The two charts
  - `src/components/inputs/`: Policy options panel
  - `src/components/layout/`: Footer
  - `src/hooks/`: Custom hooks (URL sync, nationwide impacts data)
  - `src/store/`: Zustand state management
  - `public/data/`: Pre-computed nationwide impacts JSON files (2026-2035)
- **api/**: Modal serverless Python API using PolicyEngine-US.
  - Endpoints: health, calculate_single, calculate_salt_axis, calculate_income_axis, calculate_two_axes

## Code Style
- TypeScript with strict mode
- Functional React components with hooks
- Mantine v8 for UI components
- Recharts for all charts (not Plotly)
- Design tokens in `frontend/src/designTokens.ts`
