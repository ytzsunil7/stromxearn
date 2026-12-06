# stromxearn

A mobile-first prototype for discovering age-appropriate learning, creative and community activities.

## Current status

This repository contains a frontend prototype in `index.html`:
- Responsive dashboard and navigation
- Demo activities with category filters
- Demo points and activity history (in-memory only)
- Rewards preview with all redemption disabled
- Admin setup checklist (not a real admin console)

## Important safety and product notes

- Demo points have no cash value and are not redeemable.
- No cash payouts, paid surveys, or external reward integrations are enabled.
- Minors must only see age-appropriate features. Any future age-restricted rewards must be unavailable to minors and handled with appropriate age verification and legal review.
- Never ask users for passwords, OTPs, payment to unlock tasks, or unnecessary sensitive information.
- Admin permissions must be enforced server-side; hiding frontend controls is not security.

## Planned technical direction

- Frontend: HTML, CSS and JavaScript (prototype)
- Backend: Supabase Auth + PostgreSQL (not configured)
- Hosting: Vercel or Render (not deployed)

Before adding a backend:
1. Define privacy, moderation, age and reward eligibility policies.
2. Enable Row Level Security on every exposed database table.
3. Keep service-role keys and all secrets on the server only.
4. Implement trusted server-side admin authorization.
5. Test authentication, access controls and data deletion flows.

## Run locally

Open `index.html` in a modern browser. No build step is required for this prototype.
