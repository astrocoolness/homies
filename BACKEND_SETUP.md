# Backend setup

Everything here is free. Without any of it the app still works: progress stays on
the phone, and the hand-written situations and characters are used.

## 1. Database (saves, friend links, daily limits)

1. Supabase → project **Rva.guru** → SQL Editor → run `supabase/homies.sql` once.
   It only adds tables that start with `homie_` plus `custom_homies`, and one private bucket.
2. Project Settings → API keys: copy the project URL and a **secret** key.

## 2. Pictures and words (Cloudflare Workers AI)

1. Cloudflare dashboard → AI → Workers AI → **Use REST API** → create the token.
2. Copy the token and the account ID.

Stay on the **Workers Free** plan. It allows 10,000 neurons a day and then stops.
On Workers Paid, anything over that is billed. A portrait or photo uses roughly
110 neurons, and the app stops itself at 80 pictures a day.

Optional: a free key from openrouter.ai handles the writing first (50 requests a
day), which leaves more of the Cloudflare allowance for pictures.

## 3. Vercel → homies1 → Settings → Environment Variables

| Name | Value | Needed for |
|---|---|---|
| `SUPABASE_URL` | project URL from step 1 | saves, friends, limits |
| `SUPABASE_SERVICE_ROLE_KEY` | secret key from step 1 | saves, friends, limits |
| `CLOUDFLARE_ACCOUNT_ID` | from step 2 | pictures |
| `CLOUDFLARE_AI_TOKEN` | from step 2 | pictures, writing |
| `OPENROUTER_API_KEY` | optional | writing |
| `FLYSPACE_SUPABASE_URL` | the flyspace project's URL | "Check my page" |
| `FLYSPACE_PUBLISHABLE_KEY` | the flyspace project's **publishable** key | "Check my page" |

Most free text models keep what they're sent. Names and descriptions typed into the
Maker go to them; photos never do (those go only to Cloudflare).

Never put `VITE_` in front of these. Redeploy after adding them.

`GEMINI_API_KEY` and `SUPABASE_DB_URL` are no longer used by the game.
`XAI_API_KEY` is ignored unless `HOMIES_PAID_AI=on`, which also turns on paid
10-second films. Leave that unset to stay free.

## 4. Try it

1. Settings → Make a Homie → add a photo. A portrait means pictures work.
2. Copy the shelf code, open it on another phone. The same house means saves work.
3. Settings → that Homie → "A real person?" → open the link in a private window.

## Limits

Set in `src/game/guard.server.ts`: per visitor per day, 12 pictures and 40 bits of
writing; for everyone together, 80 and 400.
