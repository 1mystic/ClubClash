<div align="center">
<img width="1200" height="475" alt="GHBanner" src="" />
</div>

# ClubNimbus (multi-tenant SaaS)

## Local run (recommended)

**Prereqs**
- Node.js
- Firebase CLI (`npm i -g firebase-tools`)

**1) Firebase project setup**
- Create project in Firebase Console (Spark is fine to start)
- Enable:
  - Authentication (Google provider)
  - Firestore Database
  - Storage
- In Firebase Console → Project settings → Web app, copy Firebase config values
- Edit `.firebaserc` and set `"default"` to your Firebase project id (must be lowercase)

**2) Frontend env**
- Copy `frontend/.env.example` → `frontend/.env.local`
- Fill in `VITE_FIREBASE_*` for your Firebase project
- Optional for localhost: `VITE_DEFAULT_TENANT="iitb"`
- For full local backend emulators: set `VITE_USE_FIREBASE_EMULATORS="true"`

**3) Install deps**

```bash
npm install --prefix frontend
npm install --prefix backend/functions
```

**4) Start backend + Firebase emulators (from repo root)**

First-time only:

```bash
firebase init emulators
```

```bash
firebase emulators:start --only auth,firestore,functions,storage
```

Optional for local callable testing without App Check:
- Copy `backend/functions/.env.example` → `backend/functions/.env`

**5) Start the frontend (separate terminal)**

```bash
npm run dev
```

### Running by directory (explicit)

**Frontend directory**
```bash
cd frontend
npm install
npm run dev
```

**Backend directory**
```bash
cd backend/functions
npm install
npm run build
```

**Firebase emulators (repo root)**
```bash
cd ..
cd ..
firebase emulators:start --only auth,firestore,functions,storage
```

## Production deploy

**1) Set Firebase project**
- Edit `.firebaserc` and set `"default"` to your Firebase project id

**2) Deploy**

```bash
firebase deploy
```

PowerShell note (comma lists must be quoted):

```powershell
firebase deploy --only "functions,firestore"
```

## Notes
- This project supports **Spark-only** operation: **no Cloud Functions** required for admin features.
- All admin/super-admin writes are done directly from the client and enforced by **Firestore Security Rules** (`backend/firestore.rules`).
- **Logo upload is disabled on Spark** because Storage isn’t available in your plan.

### Required initial setup in Firestore (Spark)
- Create a tenant document: `tenants/{subdomain}`
  - Example: `tenants/iitm`
- Create a user profile document for your signed-in admin/super-admin user:
  - `users/{YOUR_FIREBASE_UID}`
  - Fields: `{ "tenantId": "{subdomain}", "role": "admin" }`
  - For super-admin portal: set `role: "superAdmin"`
