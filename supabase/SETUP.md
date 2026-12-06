# STROMXEARN backend setup

This folder prepares the database layer. It is not connected to the live website yet.

## Before running
1. Create a dedicated Supabase project for STROMXEARN (do not reuse another app's project).
2. Open that project's SQL Editor.
3. Review `schema.sql`, then run it.
4. Confirm the three tables exist and RLS is enabled on all of them.

## Current security design
- Profiles: each signed-in member can read and update only their own display name.
- Activities: active learning/creative/community activities are readable.
- Point history: members can read only their own events.
- Browser clients cannot create or edit point events; a future server-side function must validate activity completion before awarding points.
- No cash payout, payment, or redemption system is included.
- Do not collect birth dates or sensitive identity details in this starter schema.

## Important
- Use only a publishable key in browser code.
- Never put a Supabase service-role/secret key in GitHub or frontend files.
- Configure Auth redirect URLs to the exact GitHub Pages origin:
  `https://ytzsunil7.github.io`
- The app's Auth flow and database connection still need to be implemented and tested after the dedicated project is ready.
