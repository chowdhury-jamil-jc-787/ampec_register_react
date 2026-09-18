# AMPEC Register Professional v9 Validation

Validation executed against the full v9 source tree.

```text
Import check passed for 106 source files.
CSS validation passed for 23 style files.
```

Additional v9 checks:

- `polish-v9.css` and `dark-mode-v9.css` are imported after all earlier visual layers.
- Dark KPI cards retain explicit tone accents for indigo, green, amber, and rose.
- KPI right rails are explicitly restored in dark mode with tone-aware glow and icon surfaces.
- Dashboard `dashboard-panel` receives a dark surface, fixing the Approval Queue light-card regression.
- Leave clear/pending states use green/amber dark-mode states with readable text and controls.
- New motion is finite or interaction-driven and supports `prefers-reduced-motion`.
- Existing API modules, routes, permission helpers, infinite scrolling, responsive tables/cards, and self-clock exclusion logic were not changed.

A production Vite build requires installed npm dependencies. `node_modules` is not included in this source package, so repository validation scripts were used in this environment.
