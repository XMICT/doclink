# DL-028 · línea base (antes de mover a src/)

Base: origin/release @ 2b52826. Se trabaja en la rama DL-028 sobre el repositorio principal (sin worktrees).

- types:check: sin errores
- node --test (3 archivos): 14 pass, 0 fail
- npm run build: OK, 3152 páginas estáticas
- Aviso conocido: 'Failed to download dynamic font' (OG, fuente de red; no afecta)

## Tabla de rutas (npm run build)
```
Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /api/chat
├ ƒ /api/openapi-proxy
├ ƒ /api/search
├   /docs/[[...slug]]
│ ├ ● /docs/almacen/flujo
│ ├ ● /docs/almacen/introduccion
│ ├ ● /docs/almacen/permisos
│ └ ● [+1045 more paths]
├ ○ /llms-full.txt
├   /llms.mdx/docs/[[...slug]]
│ ├ ● /llms.mdx/docs/almacen/flujo/content.md
│ ├ ● /llms.mdx/docs/almacen/introduccion/content.md
│ ├ ● /llms.mdx/docs/almacen/permisos/content.md
│ └ ● [+1045 more paths]
├ ○ /llms.txt
└   /og/docs/[...slug]
  ├ ● /og/docs/almacen/flujo/image.png
  ├ ● /og/docs/almacen/introduccion/image.png
  ├ ● /og/docs/almacen/permisos/image.png
  └ ● [+1045 more paths]


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
●  (SSG)      prerendered as static HTML (uses generateStaticParams)
ƒ  (Dynamic)  server-rendered on demand

npm run build  925.65s user 75.92s system 712% cpu 2:20.51 total
```
