# STROMXEARN backend setup

STROMXEARN is connected to the existing Supabase project named `stromx-ai` using separate, prefixed tables. The unrelated `public.projects` table was left untouched.

## Connected project
- Project URL: `https://wgznispjtqttdyuptyep.supabase.co`
- Database tables: `stromxearn_profiles`, `stromxearn_activities`, `stromxearn_point_events`
- Browser uses the project's publishable key only. It is designed to be public; database security relies on grants and RLS.

## Authentication
The website now supports email/password sign-up and sign-in. For email verification, add this redirect URL in Supabase Dashboard → Authentication → URL Configuration → Redirect URLs:

`https://ytzsunil7.github.io/stromxearn/`

Set the Site URL to:

`https://ytzsunil7.github.io/stromxearn/`

If email confirmation is enabled, new members must verify their email before signing in. The website creates a basic profile on first authenticated session.

## Security model
- Profiles: members can read/update only their own profile.
- Activities: active learning/creative/community activities are readable.
- Point history: members can read only their own events.
- Browser clients cannot create or edit point events. Real point awards are not enabled until a server-side activity validation flow is built and reviewed.
- No cash payout, payment, or redemption system is included. Cash rewards remain unavailable to minors.
- Do not collect birth dates or sensitive identity details in this starter schema.

## Important
- Never put a Supabase service-role/secret key in GitHub or frontend files.
- Only the publishable key is used in the browser.
- Do not grant client write access to point history.
- Admin roles must use trusted server-side authorization / app_metadata, never user-editable user_metadata.
