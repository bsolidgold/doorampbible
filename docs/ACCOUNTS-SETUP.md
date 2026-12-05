# Turning accounts on

The live site is <https://doorampbible.com> (Vercel also serves it at
`doorampbible.vercel.app`). Both addresses are registered below, so sign-in
works whichever one someone lands on.

The code is already deployed. Until the four groups of values below are added
to Vercel, the site works exactly as it does today and `/account` simply says
accounts aren't switched on yet. Nothing breaks while you work through this,
and you can stop halfway.

Everything here is free. Budget about twenty minutes.

Add every value in **Vercel → your project → Settings → Environment Variables**,
for Production, Preview and Development. Redeploy afterwards — environment
variables only take effect on a new deployment.

**This needs someone with access to the Vercel dashboard.** There is no way to
do it from the repository: this repo is public, so a secret committed here
would be readable by anyone and scraped within minutes. If you sign in to
Vercel with the same GitHub account that owns this repo, you most likely
already have the access you need.

> Never paste any of these values into a chat, a commit, or a Discord message.
> They are passwords for your site.

---

## 1. The session secret

This signs the cookie that keeps people signed in. Generate one:

    openssl rand -base64 32

| Name | Value |
|---|---|
| `AUTH_SECRET` | the string that command printed |

If you ever change it, everyone gets signed out. That is the only consequence.

---

## 2. The database (Neon)

1. Sign up at <https://neon.tech> and create a project. The free tier is fine.
2. On the project dashboard, copy the **connection string**. It looks like
   `postgresql://user:password@ep-something.aws.neon.tech/neondb?sslmode=require`.
3. Add it to Vercel:

| Name | Value |
|---|---|
| `DATABASE_URL` | the connection string |

4. In the Neon console open **SQL Editor**, paste the whole contents of
   [`db/schema.sql`](../db/schema.sql) from this repository, and run it. It
   creates one table, `ndl_users`. Running it twice is harmless.

---

## 3. Discord sign-in

1. Go to <https://discord.com/developers/applications> and click
   **New Application**. Name it something like `NDL Dooramp Bible`.
2. In **OAuth2**, under **Redirects**, add exactly:

       https://doorampbible.com/api/auth/callback/discord

   Add the Vercel URL as a second redirect too, so preview builds and the
   fallback address keep working — you can have as many as you like:

       https://doorampbible.vercel.app/api/auth/callback/discord
3. Still in **OAuth2**, copy the **Client ID**, then **Reset Secret** and copy
   the **Client Secret** (it is shown once).

| Name | Value |
|---|---|
| `AUTH_DISCORD_ID` | the Client ID |
| `AUTH_DISCORD_SECRET` | the Client Secret |

---

## 4. Google sign-in

1. Go to <https://console.cloud.google.com/apis/credentials> and create a
   project if you don't have one.
2. Configure the **OAuth consent screen**: External, give it a name and your
   email. You can leave it in "Testing" while you try it out, but only accounts
   you list as test users can sign in until you publish it.
3. **Create Credentials → OAuth client ID → Web application**. Under
   **Authorised redirect URIs** add exactly:

       https://doorampbible.com/api/auth/callback/google
       https://doorampbible.vercel.app/api/auth/callback/google

4. Copy the client ID and secret.

| Name | Value |
|---|---|
| `AUTH_GOOGLE_ID` | the client ID |
| `AUTH_GOOGLE_SECRET` | the client secret |

---

## Doing only some of it

The pieces are independent:

- **Discord only** — skip step 4. Only the Discord button appears.
- **Google only** — skip step 3. Only the Google button appears.
- **No `DATABASE_URL`** — people can still sign in, but nothing is recorded, so
  the account page won't show a join date. Worth having for a quick test.
- **No `AUTH_SECRET`, or no provider at all** — the account page says accounts
  aren't switched on. This is today's state.

---

## Checking it worked

Visit `https://doorampbible.com/api/account/status`. It answers with
something like:

    {"ready":true,"providers":["discord","google"],"database":true}

`ready: false` means `AUTH_SECRET` or both providers are missing.
`database: false` means `DATABASE_URL` is missing.

Then sign in at `/account`, and check the row landed:

    SELECT display_name, provider, created_at FROM ndl_users;

---

## What accounts do, and don't do, yet

An account is identity only. Doo Dollars, packs, graded cards, the auction
house and both collections are still stored in each visitor's browser, and
signing in does **not** move them onto the account. That was deliberate — the
next step is putting collections on the server, and it needs its own design
pass so that serial numbers are genuinely unique and trades can't duplicate a
card.

Because collections are still browser-side, they remain editable by anyone who
knows how to open developer tools. That doesn't change until the cards live in
Postgres.
