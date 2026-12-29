# MD Group — project rules

## STRICT: the main website and the PWA are two different products
They share one domain, one codebase and one Firebase project, but the use case and the interface are totally different. Never merge them.

| | Main website | PWA (app mode, `html.app-mode`) and `mobile/` |
|---|---|---|
| Purpose | Company website: services, about, enquiries | Customers find help at home, workers find jobs |
| Admin | `/admin-main` (`src/app/admin-main`, `requireAdmin`) | `/pwa-admin` (`src/app/pwa-admin`, `requirePwaAdmin`) |
| Admin logins | `users/{uid}.role == "admin"` | `pwaAdmins/{uid}` — own accounts and own sign-in session |
| Requests | `enquiries` | `homeRequests`, `bookings`, `serviceRequests`, `payments`, `users` (customers and workers) |

- Do not mix one admin's shell, login form, pages or navigation in the other. The PWA links only to `/pwa-admin`.
- Anything a customer sends from the PWA must reach the PWA admin only; anything from the website, the main admin only.
- The website has NO customers, workers, membership, registration or member login. Those exist only in the app and are managed only in the app admin. The website login is for main admins; `/register`, `/membership` and `/dashboard` are wrapped in `AppOnly`.
- The main admin has only: Dashboard, Enquiries, Website Settings, Admins & Roles. The two admins share a sidebar and toggle for main admins, but never data, actions or settings.
- Every record people create is saved with `postedFrom: "website" | "app"` and `appType: "pwa" | "android" | "ios" | null` (`postOrigin()` in `src/lib/origin.ts`, from the `X-MD-Client` header). New create routes must add it.
- In the app, services and jobs are shown with real photos (`src/lib/servicePhotos.ts`, files in `public/photos/services`), never icons or drawings. Credits: `/photo-credits`.
- The main admin opens only on the website. Inside the PWA or the Android app it is blocked (`WebsiteOnly`); those offer only `/pwa-admin`.
- On the website, main admins switch between the two panels with the Website / App toggle (`AdminToggle`), without a second login. For them the sidebar stays the same on both sides (`AdminShell`); only the menu under the toggle and the page change. PWA admins keep their own `PwaAdminShell` look. Each side shows only its own settings. PWA admins never see the toggle or the website side, and inside the app only a PWA admin login works.
- In the main admin, everything that edits the website itself is in the sidebar group "Website Settings".
- A design change asked for one side must not change the other.

## Services
- `src/lib/trades.ts`: home trades. Shown to customers AND offered as worker skills.
- MD Group's own services with sub-services (Surveying, Planning, Construction, Soil Testing, Interior): customers only, never in worker screens.
- The React Native app in `mobile/` mirrors the PWA; copy changes there too. Exception: its loading screens use the animated MD logo (`LogoLoader`), only in the Android / iOS app.
