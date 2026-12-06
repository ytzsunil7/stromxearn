# stromxearn

A mobile-first learning and creativity platform with Supabase authentication and a server-verified learning quiz.

## Implemented
- Responsive dashboard and mobile navigation
- Supabase email/password sign-up, sign-in and password-reset integration
- Editable member display name
- User profile creation and private learning history
- Live activity catalogue from Supabase
- Three interactive quizzes: Online Safety Basics, Digital Skills Basics, and Privacy Check
- Private creative practice drafts for idea, content-planning and offline kindness activities; drafts stay in the current browser and do not earn points
- Creative/community activities are clearly labelled as practice-only until a server-reviewed completion flow is implemented
- Server-side answer validation and point awarding through a JWT-protected Supabase Edge Function
- Database uniqueness protection against duplicate completion awards
- Rewards preview with redemption disabled
- PWA manifest, icon and service worker

## Not yet complete
- Supabase Auth Site URL / email redirect allowlist must be confirmed in the Dashboard
- Live end-to-end signup, email verification and quiz testing still needs a real browser session
- Remaining learning/creative/community activities need their own validated completion flows
- Admin roles, moderation console and audit trail are not implemented
- Leaked-password protection is currently disabled in Supabase Auth and needs a Dashboard setting change
- No reward redemption or cash payout system exists

## Safety and privacy
- Learning points are progress indicators only; they are not money and cannot be redeemed.
- No cash payouts, paid surveys, gambling, or external reward integrations are enabled.
- Do not request passwords, OTPs, payment to unlock tasks, identity documents, or unnecessary sensitive information.
- Admin authorization must be enforced server-side using trusted claims, never user-editable profile metadata.
- Keep Supabase service-role/secret keys only in server-side function secrets. Never commit them or place them in browser code.

## Stack
- Frontend: HTML, CSS and JavaScript
- Backend: Supabase Auth, PostgreSQL and Edge Functions
- Hosting target: GitHub Pages

## Project URL
https://ytzsunil7.github.io/stromxearn/

See `supabase/SETUP.md` for the connected backend details and remaining dashboard configuration.
