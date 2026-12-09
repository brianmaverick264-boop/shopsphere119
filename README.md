# shopsphere119
advisor connect

## ShopSphere authentication
Run `npm install`, copy `.env.example` to `.env.local`, then `npm run dev`. Commit the generated lockfile. In Supabase Auth enable email/password and email confirmation, set Site URL to http://localhost:3000 (production: your HTTPS origin), and set the Confirm signup email link to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`. Configure production SMTP. Test signup, confirmation, login, refresh, logout and direct dashboard access while signed out. Run `npm run build` with environment configured. Existing profiles RLS is unchanged; profile creation is not automatic.
