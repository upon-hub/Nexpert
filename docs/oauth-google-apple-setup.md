# Nexpert OAuth Setup Guide (Google + Apple)

This guide is the operational checklist for enabling and troubleshooting **Google Sign-In** and **Apple Sign-In** for `nexpert.co.nz`.

---

## 1) Architecture Summary

- Frontend gets OAuth `id_token` from provider SDK.
- Frontend sends token to backend:
  - `POST /auth/oauth/google`
  - `POST /auth/oauth/apple`
- Backend verifies token signature/audience, finds or creates user, then issues Nexpert JWT session.

---

## 2) Required Environment Variables

### Frontend (`.env` in web app)

```env
VITE_GOOGLE_CLIENT_ID=your_google_web_client_id
VITE_APPLE_CLIENT_ID=your_apple_service_id
VITE_APPLE_REDIRECT_URI=https://nexpert.co.nz
```

### Backend (`api/.env`)

```env
GOOGLE_CLIENT_ID=your_google_web_client_id
APPLE_CLIENT_ID=your_apple_service_id
```

Critical rule: `GOOGLE_CLIENT_ID` must equal `VITE_GOOGLE_CLIENT_ID`, and `APPLE_CLIENT_ID` must equal `VITE_APPLE_CLIENT_ID`.

---

## 3) Google Console Setup (Step-by-step)

1. Open **Google Cloud Console** -> create/select project.
2. Go to **APIs & Services** -> **OAuth consent screen**:
   - Configure app name, support email, developer contact.
   - Add scopes required by your organization policy.
3. Go to **Credentials** -> **Create Credentials** -> **OAuth client ID** -> **Web application**.
4. Add **Authorized JavaScript origins**:
   - `https://nexpert.co.nz`
   - `https://www.nexpert.co.nz`
   - `http://localhost:5173` (dev)
5. Save and copy the **Client ID**.
6. Set:
   - `VITE_GOOGLE_CLIENT_ID=<client id>`
   - `GOOGLE_CLIENT_ID=<same client id>`

### Google test checklist

- On login page, click **Continue with Google**.
- Google prompt opens and account selection appears.
- Existing user logs in successfully.
- New Google email auto-creates Nexpert user and logs in.
- Browser stores auth token/cookie and app session is restored on refresh.

---

## 4) Apple Developer Setup (Step-by-step)

1. Open **Apple Developer** -> **Certificates, Identifiers & Profiles**.
2. Ensure you have:
   - A valid **App ID**.
   - A **Service ID** (for web sign-in), e.g. `nz.co.nexpert.web`.
3. Open Service ID -> enable **Sign in with Apple**.
4. Configure domain and return URL:
   - Domain: `nexpert.co.nz` (and optionally `www.nexpert.co.nz`)
   - Return URL: must exactly match `VITE_APPLE_REDIRECT_URI`
5. Save and copy the Service ID value.
6. Set:
   - `VITE_APPLE_CLIENT_ID=<service id>`
   - `APPLE_CLIENT_ID=<same service id>`
   - `VITE_APPLE_REDIRECT_URI=<configured return URL>`

### Apple test checklist

- On login page, click **Continue with Apple**.
- Apple popup appears and authentication succeeds.
- Backend accepts token and logs in user.
- First login can return user full name; later logins usually do not (expected behavior).
- Hide My Email relay accounts still log in successfully.

---

## 5) Deployment Checklist

1. Update frontend environment variables in Cloudflare Pages (project → Settings → Environment variables).
2. Update backend secrets in the Cloudflare Worker (`cd workers && npx wrangler secret put <NAME>`).
3. Redeploy the Worker first (`npm run deploy` in `workers/`), then the Pages project (git push triggers rebuild).
4. Verify production sign-in on:
   - `https://nexpert.co.nz`
   - mobile browser Safari + Chrome

---

## 6) Troubleshooting

### A) `GOOGLE_CLIENT_ID is not configured`

- Backend missing `GOOGLE_CLIENT_ID`.
- Fix: set backend env var and redeploy backend.

### B) `Google Sign-In is not configured. Missing VITE_GOOGLE_CLIENT_ID`

- Frontend missing `VITE_GOOGLE_CLIENT_ID`.
- Fix: set frontend env var and redeploy frontend.

### C) Google popup not displayed / blocked

- Third-party cookies blocked, popup blocked, or origin mismatch.
- Fix:
  - Allow popups/cookies.
  - Confirm origin exact match in Google credentials.
  - Test in incognito with extensions disabled.

### D) Apple sign-in fails with audience/issuer error

- `APPLE_CLIENT_ID` mismatch or wrong Service ID.
- Fix: frontend and backend must use same Service ID.

### E) Apple callback mismatch error

- `VITE_APPLE_REDIRECT_URI` differs from Apple Service ID return URL.
- Fix: make the URI exactly identical (scheme/domain/path).

### F) Apple missing email

- User can deny email share; Apple may not return email repeatedly.
- Current backend requires email for account mapping.
- Fix options:
  - Ask user to re-authorize and share email.
  - Use relay email path as primary identity.

---

## 7) Security Notes

- Always verify OAuth tokens server-side.
- Never trust email/account identity from frontend payload.
- Keep JWT secret rotated and protected.
- Use HTTPS only in production.

---

## 8) Mobile Validation Checklist

- iOS Safari: Google and Apple popup can open and return to app.
- Android Chrome: Google popup works and session persists.
- No hidden controls at small widths (navigation remains accessible).
- Login form, errors, and buttons do not overflow viewport.
