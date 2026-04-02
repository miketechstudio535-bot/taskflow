# TaskFlow App — Setup Guide
## Built by MikeTechStudio

---

## STEP 1 — Set up Supabase database

1. Go to https://supabase.com/dashboard/project/akdbwcpcxqfhkmotcnxp
2. Click **SQL Editor** in the left sidebar
3. Click **New query**
4. Copy the entire contents of `supabase-schema.sql`
5. Paste it in and click **Run**
6. You should see "Success" — your database is ready!

---

## STEP 2 — Get your Supabase API key

1. In Supabase, go to **Settings → API**
2. Copy the **anon/public** key (the long one)
3. Open `.env.example`, copy it and rename to `.env.local`
4. Paste your anon key as `REACT_APP_SUPABASE_ANON_KEY`

---

## STEP 3 — Enable Email auth in Supabase

1. Go to **Authentication → Providers**
2. Make sure **Email** is enabled (it is by default)
3. Optional: turn off "Confirm email" for easier testing during development

---

## STEP 4 — Run the app locally

```bash
# Install dependencies
npm install

# Start development server
npm start
```

App opens at http://localhost:3000

---

## STEP 5 — Deploy FREE on Vercel

1. Go to https://vercel.com and sign up with GitHub
2. Click **New Project** → Import your GitHub repo
3. Framework: **Create React App**
4. Add environment variables (same as .env.local):
   - REACT_APP_SUPABASE_URL
   - REACT_APP_SUPABASE_ANON_KEY
5. Click **Deploy**

Your app will be live at `https://taskflow-xxx.vercel.app`

---

## STEP 6 — Connect to your landing page

In `taskflow.html` (your landing page), update the "Start free trial" buttons to point to your Vercel URL:

Change: `href="mailto:..."`
To: `href="https://your-vercel-url.vercel.app/signup"`

---

## STEP 7 — Add Stripe payments (later)

When ready to collect real payments:
1. Create account at https://stripe.com
2. Create 2 products: TaskFlow Pro ($12/mo) and TaskFlow Team ($29/mo)
3. Copy the Price IDs into .env.local
4. The Pricing page already handles the email flow for now

---

## What's working right now:
✅ User signup with email + password
✅ 7-day free trial counter
✅ Login / logout
✅ Create projects
✅ Add tasks with priority, due dates, status
✅ Move tasks between To Do / In Progress / Done
✅ Delete tasks
✅ Trial expiry banner (3 days before + after expiry)
✅ Upgrade prompt linked to Pricing page
✅ All data saved permanently in Supabase

## Coming next:
⬜ Stripe automated billing
⬜ Team invitations
⬜ Task comments
⬜ File attachments
