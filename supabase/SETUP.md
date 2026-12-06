# STROMXEARN backend setup

STROMXEARN uses the existing Supabase project named `stromx-ai` with separate, prefixed tables. The unrelated `public.projects` table is not modified.

## Connected project
- Project URL: `https://wgznispjtqttdyuptyep.supabase.co`
- Tables: `stromxearn_profiles`, `stromxearn_activities`, `stromxearn_point_events`
- Browser code uses only the publishable key. It is intended to be public; RLS and database grants protect data.

## Authentication
Email/password sign-up, sign-in, password-reset email requests, and editable display names are integrated. In Supabase Dashboard → Authentication → URL Configuration, add this Redirect URL and set it as the Site URL:

`https://ytzsunil7.github.io/stromxearn/`

If email confirmation is enabled, new members must verify their email before signing in. The site creates a basic profile after the first authenticated session.

## Learning quiz and points
- The `stromxearn-quiz-submit` Edge Function is deployed with JWT verification enabled.
- It verifies the signed-in user on the server and checks the answer server-side.
- The server reads the point value from `stromxearn_activities`; it never trusts a points amount sent by the browser.
- A unique database index prevents a second completion award for the same activity and account.
- Browser clients have SELECT-only access to point history. They cannot write point events.
- Three working one-question quizzes are available: Online Safety Basics, Digital Skills Basics, and Privacy Check. Creative and community activities remain labelled Coming soon until their own validated flows are implemented.

## Security and age safety
- Profiles: members can read/create/update only their own profile.
- Activities: active activities are readable.
- Point history: members can read only their own events.
- No cash payout, payment, redemption, or paid task system is enabled. Points are learning progress only and have no cash value.
- Do not collect birth dates, identity documents, passwords, OTPs, or other sensitive identity details in the activity flow.
- Admin permissions must use trusted server-side authorization / `app_metadata`, never user-editable `user_metadata`.

## Important
- Never put a service-role/secret key in GitHub or frontend files.
- Supabase Edge Functions receive server-side environment variables automatically; the function uses the service-role key only inside the server runtime.
- Do not grant client write access to point history.
