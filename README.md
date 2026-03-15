# MiniQ Ops UX Demo

Runnable React/Vite demo for explaining MiniQ Ops CRM UX decisions through side-by-side `NG` vs `OK` comparisons.

## Run

```bash
npm install
npm run dev
```

## Structure

- `src/design/tokens.js`: extracted token object `T` plus evidence constants from `miniq-color-system-v3.jsx`
- `src/components/`: shared shell, navigation, panes, evidence, metrics, and interaction log UI
- `src/features/`: 9 demo tabs, with the first 4 implemented more deeply
- `src/config/clientConfig.js`: branding, labels, records, and visibility controls
- `references/`: copied source wireframe and color-system reference files for traceability

## Notes

- The demo implements 9 tabs, matching the actual wireframe content.
- High contrast mode is available from the header and remaps CSS variables without changing the source tokens.
- Source evidence links include the bundled `public/docs` PDF placeholder/reference asset.
