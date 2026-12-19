<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# CaterPro Client — Agent Rules

- Always read `CATERPRO_DESIGN_INSTRUCTIONS.md` and `PRD.md` before UI work.
- Use design tokens from globals.css only; no hard-coded colours or font sizes.
- Typography is compact: body 14px, labels 10.5px uppercase tracked, headings never oversized.
- Reuse components in `components/ui` and `components/shared`; do not duplicate.
- Buttons: only primary / secondary / ghost. Cards equal height. Images fixed aspect ratios.
- Every data view needs loading (skeleton), empty and error states.
- Never trust the client for price/amount/role; UI only displays server values.
- Never commit secrets. Use `.env.local` and `.env.example`.
- Commit after each meaningful unit with Conventional Commits (feat:, fix:, style:, refactor:, docs:).
- Before finishing any task: run lint + build, check 360px and 1440px layouts.
- This repo stays TypeScript (`.tsx`) per design instructions §2 ("stay consistent with whatever exists"); design files are referenced as `.js` there but map to their `.tsx` equivalents here.
