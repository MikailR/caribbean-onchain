# Members area setup

The website stays static. Sign-in and private data are handled by a Supabase project that you own.
Until `members-config.js` is filled in, the members area stays hidden and the site works as before.

## 1. Create the database
1. Create a project at supabase.com.
2. Open **SQL Editor**, paste all of `supabase/setup.sql`, and select **Run**.

## 2. Create the Google sign-in
1. In Google Cloud Console, create a project and set up the **OAuth consent screen** (audience: External).
2. Create an **OAuth client ID** of type **Web application**.
3. Under **Authorized redirect URIs**, add `https://YOUR-PROJECT.supabase.co/auth/v1/callback`.
4. **Publish** the consent screen. While it is in testing mode, only listed test users can sign in.

## 3. Connect them in Supabase
1. **Authentication > Sign In / Providers > Google**: turn it on, and paste the client ID and client secret. The secret goes here only, never in this repo.
2. Turn the **Email** provider off, since members only use Google.
3. **Authentication > URL Configuration**:
   - Site URL: `https://mikailr.github.io/caribbean-onchain/`
   - Redirect URLs: the same address, plus `http://localhost:8000/` for local testing

## 4. Turn it on
Put the project URL and the **publishable** key in `members-config.js`. Both are safe to publish. Never use a `secret` or `service_role` key.

## Day to day (Supabase Table Editor)
- **Add a member:** add a row to `members` with their Google email in lower case and their name. Delete the row to remove access.
- **Add a private event:** add a row to `member_events`.
- **Review a hosting request:** set `status` to `approved` or `declined` in `hosting_requests`. If it is open to everyone, also add it to `events` in `data.js` so visitors see it.
