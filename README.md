# Share

Personal file/text sharing. Upload a file or paste text, get a link (random or custom like `/my-sheet`), and it disappears after 1, 3 or 7 days.

- **Files** → Vercel Blob (uploaded straight from the browser, up to 500 MB; Blob deletes them itself via `ttlDays`)
- **Links + text** → Upstash Redis (keys expire on their own)
- **Uploading** needs a password only if `UPLOAD_PASSWORD` is set (recommended once deployed, otherwise anyone who finds the site can upload); **viewing** only needs the link

## Deploy to Vercel

1. Push this folder to a GitHub repo and import it at vercel.com/new.
2. In the project → **Storage**:
   - **Create → Blob** and connect it (adds `BLOB_READ_WRITE_TOKEN`).
   - **Create → Upstash for Redis** (Marketplace, free plan) and connect it (adds `KV_REST_API_URL` / `KV_REST_API_TOKEN`).
3. *(Optional, recommended)* **Settings → Environment Variables** → add `UPLOAD_PASSWORD` (make it long).
4. Redeploy.

## Run locally

```bash
npm install
npx vercel link && npx vercel env pull .env.local   # pulls the store tokens + password
npm run dev
```

## Limits

- Vercel Blob free tier: ~1 GB storage. Blob expiry runs daily at UTC midnight, so a file can outlive its link by up to a day; the link itself stops working on time.
- Anyone who has a link can open it. Random links are 6 characters; don't put secrets behind a guessable custom name.
