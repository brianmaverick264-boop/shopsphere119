# shopsphere119
advisor connect

## ShopSphere authentication
Run `npm install`, copy `.env.example` to `.env.local`, then `npm run dev`. Commit the generated lockfile. In Supabase Auth enable email/password and email confirmation, set Site URL to http://localhost:3000 (production: your HTTPS origin), and set the Confirm signup email link to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`. Configure production SMTP. Test signup, confirmation, login, refresh, logout and direct dashboard access while signed out. Run `npm run build` with environment configured. Existing profiles RLS is unchanged; profile creation is not automatic.


## Optional Didit verification

1. Apply supabase/migrations/20261215181500_didit.sql to the Supabase project. Use a separate test project for previews.
2. Create a Didit sandbox workflow with ID, liveness and face match. Register a signed status.updated destination at https://YOUR-HOST/api/didit/webhook. Use the default verify.didit.me hosting domain.
3. Set all server variables from .env.example in the deployment secret manager. APP_URL is the canonical HTTPS origin. Use the Supabase backend secret and the matching Didit API key, workflow UUID and destination signing secret. Keep secrets out of git and client code. Redeploy. Missing configuration hides the feature.
4. Run node --test tests/didit.test.mjs on Node 24 and npm run build. Sign in and choose Verify identity. Test sandbox approval, decline, review, repeat clicks, a second account and invalid webhook signatures. Reload the dashboard after delivery. Callback query parameters never determine status. Check webhook delivery logs for 204.
5. For production use a live workflow, key, destination and secret together with DIDIT_ENVIRONMENT=live. Redeploy. Test rows are isolated from live rows.

The server validates X-Signature over unchanged bytes and checks the signed timestamp. It retrieves the current decision before updating status. The table keeps identifiers, status and start time only. No shopping or authentication action is gated.
