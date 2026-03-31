<div align="center">
<img width="1200" height="475" alt="GHBanner" src="" />
</div>

# ClubNimbus (multi-tenant SaaS)

Multi-tenant club management platform: each institute gets its own branded tenant
(`iitm.clubnimbus.app`), with isolated data, feature toggles, and admin / super-admin
dashboards — running on React + Firebase (Spark-only: no Cloud Functions required).

---

## 1. Stack overview

- **Frontend**: React + Vite + Tailwind (in `frontend/`)
- **Routing**:
  - `/` – marketing landing page (no sidebar)
  - `/app/*` – actual app (dashboard shell with sidebar)
- **Backend**: Firebase (Spark plan)
  - Authentication (Google)
  - Firestore (multi-tenant schema)
  - Storage is *not* used in Spark mode (logo upload disabled)
- **Security**:
  - All writes go through the **client SDK**, enforced by **Firestore Security Rules**  
    (`backend/firestore.rules`)

---

## 2. Project layout

- `frontend/` – Vite React app (UI, routing, tenant context, admin/super-admin pages)
- `backend/firestore.rules` – Firestore Security Rules (Spark-safe, multi-tenant)
- `backend/storage.rules` – Storage rules (kept for future; Spark Storage not used)
- `.firebaserc` – Firebase project mapping
- `firebase.json` – Emulator + rules config

---

## 3. Firebase setup (Spark plan)

**Prereqs**
- Node.js
- Firebase CLI: `npm i -g firebase-tools`

**Step 1 – Create Firebase project**
- In Firebase Console:
  - Create a project (Spark plan is fine)
  - Enable:
    - **Authentication** → Google provider
    - **Firestore Database** (Production mode)
- Create a **Web App** (</>), copy the config values.

**Step 2 – Wire project id**
- Edit `.firebaserc`:
  - Set `"default"` to your Firebase project id (lowercase), e.g.:
    - `"default": "clubnimbus-xxxx"`

**Step 3 – Frontend env**
- Copy:
  - `frontend/.env.example` → `frontend/.env.local`
- Fill:
  - `VITE_FIREBASE_API_KEY`
  - `VITE_FIREBASE_AUTH_DOMAIN`
  - `VITE_FIREBASE_PROJECT_ID`
  - `VITE_FIREBASE_STORAGE_BUCKET`
  - `VITE_FIREBASE_MESSAGING_SENDER_ID`
  - `VITE_FIREBASE_APP_ID`
- Optional:
  - `VITE_DEFAULT_TENANT="iitm"` (used on localhost when no subdomain is present)
  - `VITE_SUPPORT_EMAIL="support@yourdomain.com"` (landing-page request email)

> Keep `VITE_USE_FIREBASE_EMULATORS="false"` for now unless you want to
> run full local emulators.

---

## 4. Install & run locally

From repo root:

```bash
# Install frontend + backend deps
npm install --prefix frontend
npm install --prefix backend/functions

# Run the frontend
cd frontend
npm run dev
```

- Open `http://localhost:3000/` → marketing landing page
- Click **“Go to app”** → `http://localhost:3000/app`

> Note: this Spark setup does **not** use Cloud Functions; the `backend/functions`
> folder is present for future upgrades (Blaze), but not required now.

---

## 5. Initial Firestore bootstrap (Spark)

Because we don’t have server-side admin (no Functions), you must create
the first tenant + admin profile manually in Firestore once.

### 5.1 Create tenant document

In Firestore console:

- Collection: `tenants`
- Document ID: `iitm` (example tenant)
- Document fields:

```json
{
  "id": "iitm",
  "name": "IITM Clubs",
  "subdomain": "iitm",
  "logoUrl": "",
  "theme": {
    "primaryColor": "#0f172a",
    "secondaryColor": "#f59e0b"
  },
  "features": {
    "leaderboard": true,
    "events": true,
    "certificates": true
  }
}
```

You can change ids / names for your own institute.

### 5.2 Create user profile documents

Sign in once in the app (Google login), then copy your **UID** from
Firebase Auth → Users.

In Firestore:

- Collection: `users`
- Document ID: `{YOUR_UID}`
- Fields for **tenant admin**:

```json
{
  "tenantId": "iitm",
  "role": "admin"
}
```

- To make yourself **super admin** (see `/app/super-admin` portal), set:

```json
{
  "tenantId": "iitm",
  "role": "superAdmin"
}
```

You can have different UIDs for admin vs superAdmin if you want.

---

## 6. App routes & roles

### Public / marketing
- `/` – landing page
  - Explains product
  - Has “Request access” form (mailto to `VITE_SUPPORT_EMAIL`)
  - Includes **Google Sign In** component

### Tenant app (requires sign-in + user profile)
- `/app` – dashboard home (tenant-scoped clubs/events)
- `/app/clubs` – list clubs for current tenant
- `/app/clubs/:id` – club detail
- `/app/events` – events (requires `features.events === true`)
- `/app/leaderboard` – points leaderboard (requires `features.leaderboard === true`)

### Admin / Super Admin
- `/app/admin` – **tenant admin** dashboard
  - Create / edit clubs and events
  - Toggle features for **current tenant**
- `/app/super-admin` – **super admin** portal
  - View all tenants (Spark rules allow listing only for `role: "superAdmin"`)
  - Toggle features for any tenant
  - Create tenants
  - Seed demo clubs/events into a tenant

> Admin access is controlled purely by `users/{uid}.role` in Firestore.

---

## 7. Production deploy (Firestore rules + Hosting if desired)

For Spark-only mode, you typically deploy Firestore rules and (optionally)
Firebase Hosting; Functions deployment requires Blaze, so we skip it.

```bash
# From repo root
firebase deploy --only "firestore:rules" --project <your-project-id>
```

If you later add Firebase Hosting:

```bash
firebase deploy --only "hosting,firestore:rules"
```

PowerShell note (comma lists must be quoted):

```powershell
firebase deploy --only "hosting,firestore:rules"
```

---

## 8. Spark limitations & future upgrades

- **No Cloud Functions**: Spark cannot enable `cloudfunctions.googleapis.com` /
  `cloudbuild.googleapis.com` required for Functions deploy.
  - Current architecture avoids Functions and uses Security Rules + client SDK.
- **Storage**: Spark can be used cautiously but this template assumes no
  production Storage usage (logo upload is disabled).

If you upgrade to **Blaze**, you can:
- Turn on Cloud Functions and move admin writes and seeding logic server-side.
- Use Firebase Storage for logo uploads and richer media.

