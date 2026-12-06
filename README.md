# stromxearn

A mobile-first learning and creativity platform with Supabase authentication, server-verified quizzes, and a private practice-submission queue.

## Implemented
- Responsive dashboard and mobile navigation
- Supabase email/password sign-up, sign-in and password-reset integration
- Editable member display name
- User profile creation and private learning history
- Live activity catalogue from Supabase
- Three interactive quizzes: Online Safety Basics, Digital Skills Basics, and Privacy Check
- Private creative practice drafts for idea, content-planning and offline kindness activities; drafts stay in the current browser and do not earn points
- JWT-protected quiz endpoint with server-side answer validation and point awarding
- JWT-protected practice-submission endpoint; verified members can submit private creative/community work for a pending review queue
- Submissions are private to their owner, validated for length, and reject obvious contact details/links
- Client accounts cannot change submission status or write point events
- Database uniqueness protection against duplicate quiz completion awards
- Rewards preview with redemption disabled
- PWA manifest, icon and service worker

## Not yet complete
- Private practice submission form is connected to the deployed endpoint
- History page lists each member's own private submissions and current review status
- Private server-only reviewer role table and JWT-protected moderation Edge Function are deployed
- Reviewer workspace checks authorization server-side; no reviewer is enabled by default
- Only a trusted adult project owner may authorize an adult reviewer; child accounts must not receive reviewer access
- No reviewer can mark submissions reviewed until trusted server-side admin access is configured
- Supabase Auth Site URL / email redirect allowlist must be confirmed in the Dashboard
- Live end-to-end signup, email verification, quiz and submission testing still needs a real browser session
- Leaked-password protection is currently disabled in Supabase Auth and needs a Dashboard setting change
- No reward redemption or cash payout system exists

## Safety and privacy
- Learning points are progress indicators only; they are not money and cannot be redeemed.
- No cash payouts, paid surveys, gambling, or external reward integrations are enabled.
- Do not submit passwords, OTPs, contact details, links, identity documents, or sensitive personal information.
- Creative/community submissions remain private to the submitting account; they are not publicly posted.
- Submission review does not automatically award points.
- Admin authorization must be enforced server-side using trusted claims, never user-editable profile metadata.
- Keep Supabase service-role/secret keys only in server-side function secrets. Never commit them or place them in browser code.

## Stack
- Frontend: HTML, CSS and JavaScript
- Backend: Supabase Auth, PostgreSQL and Edge Functions
- Hosting target: GitHub Pages

## Project URL
https://ytzsunil7.github.io/stromxearn/

See `supabase/SETUP.md` for the connected backend details and remaining dashboard configuration.
