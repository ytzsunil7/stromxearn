# STROMXEARN backend setup

STROMXEARN uses the existing Supabase project named `stromx-ai` with separate, prefixed tables. The unrelated `public.projects` table is not modified.

## Connected project
- Project URL: `https://wgznispjtqttdyuptyep.supabase.co`
- Tables: `stromxearn_profiles`, `stromxearn_activities`, `stromxearn_point_events`, `stromxearn_submissions`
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
- Three one-question quizzes are available: Online Safety Basics, Digital Skills Basics, and Privacy Check.

## Private practice submissions
- The `stromxearn-practice-submit` Edge Function is deployed with JWT verification enabled.
- It accepts only the `idea`, `plan`, and `kind` practice activities from users with verified email addresses.
- Title length is 3–80 characters; response length is 20–1,500 characters.
- Obvious URLs, email addresses, and phone-number-like strings are rejected.
- Submissions are stored as `pending` and are visible only to their owner through RLS.
- Browser clients have SELECT-only access. They cannot insert directly, edit, delete, change status, or award points.
- The endpoint does not award points. The practice dialog is connected to this endpoint and preserves the local draft after submission.
- The History page shows the signed-in member's own submissions and pending/reviewed status.
- A private `stromxearn_private.reviewer_roles` table controls reviewer access; it is not exposed to browser roles.
- The `stromxearn-review-queue` Edge Function is deployed with JWT verification enabled. It checks the signed-in, verified-email user's private reviewer role on every request.
- Authorized adult reviewers can view up to 50 pending submissions and mark one as reviewed. The endpoint does not award points, publish content, or expose reviewer controls to ordinary members.
- No reviewer account is enabled automatically. A trusted adult project owner must explicitly authorize an adult reviewer through a secure server-side process; do not authorize child accounts.
- Reviewers should only handle submissions for a legitimate safety/moderation purpose and should not copy or publicly share member content.

## Security and age safety
- Profiles: members can read/create/update only their own profile.
- Activities: active activities are readable.
- Point history: members can read only their own events.
- Submissions: members can read only their own submissions; inserts are server-side only.
- No cash payout, payment, redemption, or paid task system is enabled. Points are learning progress only and have no cash value.
- Do not collect birth dates, identity documents, passwords, OTPs, contact details, or other sensitive identity details in the activity flow.
- Admin permissions must use trusted server-side authorization / `app_metadata`, never user-editable `user_metadata`.

## Important
- Never put a service-role/secret key in GitHub or frontend files.
- Supabase Edge Functions receive server-side environment variables automatically; the function uses the service-role key only inside the server runtime.
- Do not grant client write access to point history or submissions.

### One remaining dashboard security setting

Supabase Security Advisor currently reports **Leaked Password Protection Disabled**. In the Supabase Dashboard, open **Authentication → Security and Protection** (the exact menu label may vary), enable leaked-password protection, and save. This is a dashboard-only setting; it cannot safely be enabled by the app's browser code. Recheck the Security Advisor afterward.
