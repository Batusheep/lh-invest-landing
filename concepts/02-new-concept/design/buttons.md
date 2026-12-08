# Кнопки и состояния

> Правила концепции 02. Индекс: [DESIGN.md](../DESIGN.md). Пути к коду в перенесённых разделах считаются от папки концепции, если не указано иное.

## Button system (08.12.2026)

- Shared action styles live in styles/buttons.css; typography lives in typography.css. Use .button with .button-primary or .button-secondary. Use .button-compact for narrower contexts, .button-with-icon for 20px icons; use filled icon shapes for ordinary actions. Full width/alignment belong to layout.
- Default/Hover/Active colors use shared accent or secondary tokens; hover scales to 1.05, active to .95; transform and shadow 300ms, color 200ms. Disabled buttons do not animate. Keyboard focus is visible; reduced motion disables scaling.
- Icon controls use .button-icon with ghost or secondary variation. Toggle and swatch settings are separate controls. Navigation, accordions, footer cards, company logos, prototype tools and interface illustration graphics retain their own behavior. No section-specific overrides of ordinary button colors or interaction effects.
- Pre-refactor snapshots for targeted rollback: archives/button-system-before-2026-12-08 (project root). Keep until user approves.

- Use `.button-on-tinted` together with `.button-secondary` on pale blue surfaces where the gray default would blend in. Default: surface (white), hover: surface-muted, active: secondary. All other shared button behavior remains unchanged.

- На смартфонах до 760px обычные кнопки по умолчанию занимают всю доступную ширину; компактные и иконочные контролы сохраняют локальный размер.
