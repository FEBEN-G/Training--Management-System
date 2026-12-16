# DBH Training Hub (frontend)

Mobile-first portal for DBH Training and Research Development PLC. Next.js + TypeScript + Tailwind v4. All data is mock data kept in the browser (localStorage); there is no backend yet.

```
npm install
npm run dev -- -p 3100     # http://localhost:3100
npm run build
```

Demo access (Sign in page has shortcuts): trainee Selamawit (`selamawit.bekele@example.com`), admin Eyerusalem (`admin@dbhplc.com`). Any password of 8+ characters works in the prototype. Settings → "Reset demo data" restores the seed.

- Phases and screen list: `docs/FRONTEND_PHASES.md`
- Layout: bottom navigation on phones, top bar (trainee) or sidebar (admin, 1024 px and up) on larger screens; admin lists are cards below 1280 px and tables above.
- Design: logo-blue theme with light and dark mode (`app/globals.css`), drawn artwork in `components/art.tsx`, training banner upload in the training editor.
- Amharic: draft strings for most public and trainee screens in `lib/i18n.ts`; staff screens are mostly English, and all Amharic needs proofreading.
- Not real yet: emails, SMS, sign-in security, shared file storage, and QR codes (placeholders that do not scan).
- Backend phase will replace `lib/providers.tsx` + `lib/logic.ts` with API calls.
