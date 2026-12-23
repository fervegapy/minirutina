# CLAUDE.md — Minirutina

## What is Minirutina

Minirutina is a Paraguayan e-commerce for personalized printed routine boards for children aged 2–9. Parents customize a board online (child's name, gender, activity icons, accent color), get a real PDF preview, pay through the checkout, and Minirutina prints it on 300g coated cardstock with matte lamination and ships it (or has it ready for pickup) within 48 business hours. Three products are active today: **Rutinas** (day + night routine, two boards in one), **Recompensas** (reward chart, 5 or 10 steps) and **Semana** ("Tablero Semanal", A3 weekly board with loose velcro cards; sold only in Paraguay, Spanish only — see `SEMANA_VISIBLE` in `lib/productos.ts`).

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router; `params`, `searchParams` y `cookies()` son promesas) + React 19 |
| Styling | Tailwind CSS v4 with `@theme inline` in `globals.css` |
| Components | shadcn/ui v4 (base-ui primitives) |
| Database | Supabase (Postgres, Auth via magic link, Storage) |
| Payments | dLocal Go (native Guaraníes, redirect or embedded SmartFields) — see `lib/dlocal.ts`, `lib/dlocal-config.ts` |
| Language | TypeScript |
| Fonts | Inter (body/subheads) + Rubik (h1–h6), Google Fonts via `next/font` |
| Analytics | PostHog (`lib/posthog-client.ts` / `posthog-server.ts`) |
| Deployment | Vercel (auto-deploy on push to `main`) |

---

## Folder Structure

```
app/
  page.tsx                          # Landing page
  layout.tsx                        # Root layout (fonts: Inter + Rubik, metadata)
  productos/[slug]/page.tsx         # Product detail page (rutinas | recompensas; semana is legacy/unbuilt)
  personalizar/
    rutinas/page.tsx                # Rutinas customizer — 5 steps (Nombre → Color → Mañana → Noche → Vista previa)
    recompensas/page.tsx            # Recompensas customizer — 4 steps (Nombre → Cantidad → Sticker → Vista previa)
  checkout/page.tsx                 # Multi-item order form + dLocal payment
  pagar/[id]/page.tsx               # Resume payment on a pending pedido (from the payment-reminder email)
  confirmacion/page.tsx             # Post-order confirmation page
  auth/callback/                    # Supabase magic-link callback (token_hash flow)
  admin/
    login/page.tsx                  # Admin magic-link login
    (dashboard)/                    # pedidos, ventas, intenciones, mensajes, cupones, pagos, cms, tipo-cambio, delivery, branding
  api/
    checkout/                       # pedido (crea el pedido), create-session, pay-with-token
    dlocal/                         # public-config, webhook
  envios-y-devoluciones/, terminos/, contacto/

components/
  landing/                          # Hero, Productos, ComoFunciona, ParaQuienEs, Testimonial (built, not imported), FAQ, Footer, Header
  customizer/
    IconPicker.tsx                  # Reusable icon grid picker + ICONOS_* arrays
    ColorPicker.tsx, GenderPicker.tsx
    StepIndicator.tsx               # Progress bar
    PreviewRutinas.tsx, PreviewRecompensas.tsx
    PdfPagesPreview.tsx             # Renders the real print PDF pages in the customizer
  checkout/
    LocationPicker.tsx, MapLocationPicker.tsx   # Departamento → Ciudad → Barrio + map pin
    DlocalCardForm.tsx              # dLocal SmartFields embedded card form
  admin/                            # PedidosTable and dashboard-section components
  pdf/                              # TableroPDF, RecompensaPDF (client PDFs) + ImprentaRutinasPDF/ImprentaRecompensasPDF (print-shop PDFs)
  ui/                               # shadcn components

lib/
  productos.ts                      # Product definitions (slug, tagline, incluye, beneficios, FAQs)
  precios.ts                        # Revenue helpers, PRECIO_DELIVERY fallback constant, esCobrado/esDelivery
  delivery.ts                       # Zone-based delivery cost (reads `delivery_zonas` table)
  dlocal.ts, dlocal-config.ts       # Payment gateway
  pedido-servidor.ts                # Server-only pricing: every amount charged is computed here from the DB
  validar-pedido.ts, limites.ts     # Input validation + per-visitor rate limits for public API routes
  sitio.ts                          # Base URL for links (never use the Origin header)
  cupones.ts                        # Discount codes (can bypass dLocal entirely at 100% off)
  estado-pedido.ts                  # EstadoPedido labels/colors/next-state helper — single source of truth
  admin-emails.ts                   # ADMIN_EMAILS allowlist check for /admin
  email.ts, emails/                 # Transactional email templates (branded)
  wa-templates.ts                   # WhatsApp message templates (client + courier + imprenta)
  pdf/                              # render.ts, adjuntos.ts — PDF generation/attachment logic
  carrito.ts                        # Multi-item cart (localStorage)
  iconAssets.ts, pdfImages.ts       # Icon illustration assets for customizer + PDFs
  courier.ts, contacto.ts, site-config.ts, tipo-cambio.ts, telegram.ts, tracking.ts
  supabase.ts, supabase-browser.ts, supabase-server.ts, supabase-admin.ts
  utils.ts                          # cn() helper

types/
  pedido.ts                         # Pedido, PedidoItem, PersonalizacionRutinas/Recompensas, EstadoPedido, ProductoTipo

supabase/
  precios.sql                       # SQL to create and seed the precios table (run manually in Supabase dashboard)
```

---

## Products & Customizer Routes

| Product | Slug | Customizer route | Steps |
|---|---|---|---|
| Tablero de Rutinas | `rutinas` | `/personalizar/rutinas` | Nombre (+género) → Color → Mañana (7 íconos) → Noche (7 íconos) → Vista previa |
| Tablero de Recompensas | `recompensas` | `/personalizar/recompensas` | Nombre (+género) → Cantidad (10 o 20) → Sticker → Vista previa |
| Tablero Semanal | `semana` | `/personalizar/semana` | Nombre (+personaje) → Actividades → Tu pedido |

Product metadata (name, tagline, price, FAQs, benefits) lives in `lib/productos.ts`. `Producto` type only carries `precioDesde` as display copy — the real, editable prices live in the Supabase `precios` table (managed from `/admin/cms`) and are fetched dynamically; the value in `productos.ts` is display fallback, not the source of truth.

`PersonalizacionRutinas` (`types/pedido.ts`) still declares a `siesta` field for backward compatibility with old pedidos, but the current 5-step customizer only collects `manana` and `noche` — don't build new UI assuming `siesta` is active.

---

## Data Model

### `pedidos` table (Supabase) — see `types/pedido.ts` for the full interface

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | auto-generated |
| `created_at` | timestamptz | auto-generated |
| `producto` | text | `rutinas` \| `recompensas` (`ProductoTipo` — `semana` is not a valid value here) |
| `nombre_nino` | text | child's name |
| `color_acento` | text | hex color string |
| `personalizacion` | jsonb | product-specific (see shapes below) |
| `tipo_entrega` | text | `fisico` \| `digital` |
| `contacto` | text | email/WhatsApp contact string |
| `direccion` | text nullable | `"Pickup — …"` or `"Delivery — …"` prefix (other code branches on it), no exact address exposed publicly |
| `estado` | text | `pendiente` \| `pagado` \| `en_produccion` \| `enviado` \| `entregado` |
| `archivo_url` | text nullable | generated file URL |
| `metodo_pago`, `dlocal_payment_id`, `stripe_session_id`, `stripe_payment_intent_id`, `tipo_cambio_usado`, `moneda_pago` | — | payment snapshot, set by the webhook; null on manual/WhatsApp pedidos. `stripe_*` fields are legacy (dLocal is current). |
| `costo_envio`, `envio_zona`, `envio_calle`, `envio_numero`, `envio_referencia` | — | delivery snapshot |
| `ruc`, `razon_social` | — | optional billing data |
| `factura_path`, `factura_enviada_at` | — | invoice, uploaded manually by admin (Storage path, not URL — signed URLs regenerated on demand) |

There is also a `PedidoItem` shape (`types/pedido.ts`) for the multi-item cart — one pedido can carry several items (different kids/products) in one checkout/payment.

### `precios` table (Supabase)

| Column | Type |
|---|---|
| `producto` | text PK |
| `precio_impreso` | int (Gs.) |
| `precio_digital` | int (Gs.) |
| `updated_at` | timestamptz |

Recompensas also has separate `precio_impreso_20`/`precio_digital_20` for the 20-step variant.

### Personalizacion shapes (jsonb)

```ts
// rutinas — current customizer only fills manana/noche; siesta kept for legacy pedidos
{ manana: string[], siesta?: string[], noche: string[] }

// recompensas
{ cantidad: 10 | 20, genero?: "nino" | "nina", pasos?: number, recompensa?: string, sticker?: string }
```

---

## Design System Tokens

Defined in `app/globals.css` via `@theme inline`:

| Token | Value | Usage |
|---|---|---|
| `background` | `#faf6e7` | Warm cream — page background |
| `foreground` | `#22244e` | Deep navy blue — all text |
| `primary` | `#336aea` | "Piki" blue — CTA buttons, links, dominant brand color |
| `border` | `#e5e7eb` | Light gray — card borders |
| `--radius` | `0.75rem` | Base border radius |
| Fonts | Inter (body) + Rubik (h1–h6) | via `next/font/google` |

The palette moved from gold/mustard to blue — `#ecbc5d` (gold) is now a one-off accent (e.g. the Hero's floating "48hs" pill), not the primary color.

Per-product accent colors (used for card headers, icon highlights):

| Product | Color |
|---|---|
| Rutinas | `#a8c5a0` (sage green) |
| Recompensas | `#f5d78e` (soft yellow) |

WhatsApp contact elements use `#25D366`.

---

## Key Decisions Already Made

- **Real payment gateway: dLocal Go.** Native Guaraníes, no currency conversion. Redirect or embedded SmartFields (`DlocalCardForm.tsx`) depending on config. If a coupon covers 100% of the total, dLocal is bypassed entirely (it rejects payments under ~1 USD) and the pedido is marked paid directly.
- **Real PDF previews.** The customizer renders the actual print PDF (`PdfPagesPreview.tsx`, `lib/pdf/render.ts`) with the chosen illustrations — not just an emoji/React placeholder.
- **No user auth for customers.** Orders are identified by contact info (email + WhatsApp), no accounts.
- **Admin has auth.** `/admin` is protected by Supabase magic-link sign-in gated by an `ADMIN_EMAILS` allowlist (`lib/admin-emails.ts`) — not open internal-only access anymore.
- **Multi-item cart.** Persisted in `localStorage`, lets a customer combine several boards (different kids or products) into one pedido/payment.
- **Pickup address never public.** Pickup is free; the exact location is coordinated over WhatsApp once the order is ready, never shown in web copy or emails. Delivery cost is zone-based via the `delivery_zonas` table (`lib/delivery.ts`) — Asunción/Gran Asunción zones plus a general rate for the rest of the country; `PRECIO_DELIVERY = 35_000` in `lib/precios.ts` is a legacy fallback constant, not the live pricing source.
- **All prices in Guaraníes (Gs.)**: Formatted with `toLocaleString("es-PY")`.
- **Icon system**: `lib/iconAssets.ts` maps icon IDs to real illustration assets (some with niño/niña variants) with emoji as fallback while an illustration isn't loaded yet — not pure emoji placeholders anymore.
- **Order emails are automated**, not manual: pago-pendiente reminder (manual trigger), pedido confirmado, en camino/listo-para-retirar (adapts copy to delivery vs pickup), feedback request (on `entregado`), and an on-demand invoice email. See `lib/email.ts` / `lib/emails/`.

---

## What's Pending

- **Testimonials on the landing**: `components/landing/Testimonial.tsx` exists (with real testimonial fallback content) but isn't imported into `app/page.tsx` yet.
- **Real illustrations**: several customizer activities still fall back to emoji in `lib/iconAssets.ts` instead of a custom illustration.

---

## Seguridad

- **El navegador nunca decide plata.** Manda qué quiere y el total que ve; `lib/pedido-servidor.ts` calcula y, si no coincide, responde 409 sin cobrar.
- **El navegador no escribe en la base.** Todo insert pasa por una ruta de `app/api/` con `limitar()` y validación. La clave anon solo lee datos públicos (precios, zonas, textos).
- **El webhook de dLocal compara monto y moneda** antes de marcar `pagado`, y procesa cada pago una vez.
- **PDF final solo con pedido pagado o sesión de admin.** `/api/generate-pdf` para clientes es solo vista previa.
- **El repo es público**: ni claves (tampoco de prueba) ni correos personales en `supabase/*.sql`.
- Reglas de la base: `supabase/es_admin.sql`, `seguridad_1.sql` (antes de publicar) y `seguridad_2.sql` (después).

## Rules

1. **Always use shadcn components** (`components/ui/`) for any interactive element. Don't reach for raw HTML inputs, buttons, or selects.
2. **Spanish, Latin American neutral** — no Argentina-specific voseo constructions in UI copy (use "vos" forms sparingly and only where natural for Paraguay). No references to Argentina.
3. **Mobile-first** — design for 375px width first. Max content width is `max-w-lg` (512px) in customizers; landing sections vary (`max-w-3xl` to `max-w-5xl`) depending on the section.
4. **No shadows, no gradients** — flat design only. Use borders (`border border-[#e5e7eb]`) and background tints (`colorAcento + "33"`) for depth.
5. **Minimum button height 40px** — all interactive tap targets must be at least `h-10` (40px).
6. **Prices always in Guaraníes** — format as `Gs. X.XXX` using `toLocaleString("es-PY")`. Never use `$` or `USD`.
7. **Four Supabase clients, pick the right one:** `lib/supabase.ts` (`supabase`, anon key, no session — fine for anonymous customer flows), `lib/supabase-browser.ts` (`createSupabaseBrowserClient()`, cookie-synced session for client components), `lib/supabase-server.ts` (`createSupabaseServerClient()`, cookie-synced session for server components/actions), `lib/supabase-admin.ts` (service-role key, bypasses RLS, server-only — never import from browser or client components). None use typed generics.
