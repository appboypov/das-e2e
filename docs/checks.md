# Checks

Each command runs from the repository root as `our-infra-conventions` "Checks and tests" says.

| Check | Command |
|-------|---------|
| `build` | `npm ci --include=dev --no-audit --no-fund && npm run build` |
| `typecheck` | `npm ci --include=dev --no-audit --no-fund && npm run typecheck` |
| `test` | `npm ci --include=dev --no-audit --no-fund && npm test` |
| `e2e` | `npm ci --include=dev --no-audit --no-fund && npm run test:e2e` |
