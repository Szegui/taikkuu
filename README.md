# Taikkuu

A website for giving someone their eulogy while they are still here to hear it.

- An **organiser** signs in with Google or Facebook, names the person and gets an invitation link.
- **Contributors** open the link and write, record their voice or add a photo. No account needed.
- The organiser reads everything, picks what goes in and its order, then creates the gift link.
- The **recipient** opens the gift link to read, listen to or print the eulogy.

Built with Next.js, hosted on Netlify with Netlify Database (Postgres). Database changes live in
`netlify/database/migrations` and are applied on each deploy; never edit one that has been applied.

Run it locally with `npm install` and `netlify dev`.

The tables `bottles`, `claims`, `threads`, `messages` and `reports` belong to an earlier version of the
site. Nothing uses them now.

## Sign-in keys

Set these in Netlify under Project configuration > Environment variables, never in this repository.
A sign-in button appears only when both of its keys are set.

- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`

Each address the site runs at must be registered with both companies as
`https://<address>/api/auth/google/callback` and `https://<address>/api/auth/facebook/callback`.
