# Soul Seeking Masterclass · registration funnel

Static landing page for Sean Guderian's free live masterclass. Sign-ups are saved to Supabase, then people land on a thank-you page that sends them to the WhatsApp group.

```
index.html          Registration page (hero, ticket + countdown, tracklist, FAQ, sign-up form)
thank-you.html      "You're in. One last step." → WhatsApp group button
config.js           Supabase URL + anon key, class date (PST), table name
main.js             Countdown, form modal, sends the sign-up to Supabase
assets/             Sean's photos
supabase/schema.sql Creates the masterclass_registrations table + security rules
```

## 1. Create the table in Supabase

Supabase dashboard → **SQL Editor** → paste `supabase/schema.sql` → **Run**.

It creates `masterclass_registrations` with Row Level Security on. The public page can only **insert** rows. Nobody can read the list from the browser; you see it in **Table Editor**.

## 2. Fill in `config.js`

Supabase → **Project Settings → API**:

- `SUPABASE_URL` = Project URL
- `SUPABASE_ANON_KEY` = the **anon / public** key

Never use the `service_role` key here: this file is public.

Also set `CLASS_DATE` to the real start time in Pacific time, e.g. `2026-12-01T19:00:00-08:00`.

## 3. Fill in the placeholders in `index.html`

Search for `[Day, Date]` and `[Time]` and replace them (ticker, ticket, etc.).

## 4. Deploy

Any static host works. Easiest:

- **Netlify**: Add new site → Import from GitHub → pick this repo → no build command, publish directory `/` → Deploy.
- **Vercel**: New Project → import this repo → Framework "Other" → Deploy.

## 5. Test

Open the live URL, sign up with your own email, check that:

1. you land on the thank-you page,
2. a new row appears in Supabase → Table Editor → `masterclass_registrations`.

Signing up twice with the same email is fine: the second time it just sends you to the thank-you page without creating a duplicate.

## Tracking where sign-ups come from

Add UTM parameters to the link you share, they get saved with each row:

```
https://your-site.netlify.app/?utm_source=instagram&utm_medium=story&utm_campaign=squad
```

`joined_whatsapp` and `attended` are there to tick after the live, to follow up with people who signed up but didn't show.
