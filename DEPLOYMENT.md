# Vercel Production Deployment Guide (`wendecosmetics.com`)

This guide covers deploying `next_frontend/` to **Vercel** on **`https://wendecosmetics.com`** connected to your **Railway Laravel backend** (`https://api.wendecosmetics.com`) through **Cloudflare DNS**.

---

## 1. Domain Architecture (Important)

`wendecosmetics.com` cannot point to both Vercel and Railway at the same time:
- **Frontend (Vercel):** `https://wendecosmetics.com` and `https://www.wendecosmetics.com`
- **Backend (Railway):** `https://api.wendecosmetics.com` *(or Railway's `*.up.railway.app` URL)*

Using `api.wendecosmetics.com` for the backend keeps both apps under the `.wendecosmetics.com` root domain so Sanctum session/CSRF cookies work cleanly with `SESSION_DOMAIN=.wendecosmetics.com` and `SESSION_SAME_SITE=lax`.

---

## 2. Vercel Project Setup

1. Go to **Vercel -> Add New -> Project** and import your frontend GitHub repository.
2. **Framework Preset:** `Next.js` (auto-detected).
3. **Root Directory:** `.` (if the repo is `next_frontend/` only) or `next_frontend` (if monorepo).
4. **Build & Output Settings:** Keep Vercel defaults (`bun run build` / `next build`).
5. **Environment Variables (Production & Preview):**
   ```env
   NEXT_PUBLIC_API_URL=https://api.wendecosmetics.com
   NEXT_PUBLIC_TELEGRAM_USERNAME=wendeCosmo
   ```
6. Click **Deploy**.

---

## 3. Custom Domain on Vercel (`wendecosmetics.com`)

1. In Vercel -> **Project -> Settings -> Domains**, add:
   - `wendecosmetics.com`
   - `www.wendecosmetics.com` (recommended: redirect `www` -> `wendecosmetics.com`, or vice versa)
2. Vercel will show the exact DNS records to add in **Cloudflare**:
   - **A** record: Name `@` -> Vercel IPv4 (`76.76.21.21` or the exact IP shown in your Vercel dashboard)
   - **CNAME** record: Name `www` -> `cname.vercel-dns.com` (or the project-specific CNAME shown by Vercel)
3. **Cloudflare Proxy Setting for Vercel Domains:**
   - Set the Vercel `@` and `www` records in Cloudflare to **DNS only (grey cloud)** while Vercel issues its Let's Encrypt HTTPS certificate (or keep **DNS only** as Vercel recommends so Vercel's edge handles SSL/caching directly).
   - If you keep Cloudflare **Proxied (orange cloud)** for `wendecosmetics.com`, set Cloudflare SSL/TLS mode to **Full (strict)**.

---

## 4. Required Railway Backend Updates (for `api.wendecosmetics.com`)

Because `wendecosmetics.com` will point to Vercel, move your Railway backend custom domain from `wendecosmetics.com` to **`api.wendecosmetics.com`**:
1. In **Railway -> `laravel-ecommerce-backend` -> Settings -> Networking**, replace `wendecosmetics.com` with `api.wendecosmetics.com` (port `80` or `8080` matching your active Railway deploy).
2. In **Cloudflare -> DNS**, point `CNAME api` -> `nj76ei0f.up.railway.app` (and keep the `_railway-verify` TXT record if requested).
3. In **Railway -> Variables**, ensure:
   ```env
   APP_URL=https://api.wendecosmetics.com
   FRONTEND_URL=https://wendecosmetics.com
   CORS_ALLOWED_ORIGINS=https://wendecosmetics.com,https://www.wendecosmetics.com
   SANCTUM_STATEFUL_DOMAINS=wendecosmetics.com,www.wendecosmetics.com
   SESSION_DOMAIN=.wendecosmetics.com
   SESSION_SECURE_COOKIE=true
   SESSION_SAME_SITE=lax
   CHAPA_CALLBACK_URL=https://api.wendecosmetics.com/api/webhooks/chapa
   ```
4. Update your **Chapa Dashboard** Webhook URL to `https://api.wendecosmetics.com/api/webhooks/chapa`.
