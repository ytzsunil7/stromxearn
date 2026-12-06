import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Content-Type": "application/json",
};
const reply = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!["GET", "POST"].includes(req.method)) return reply({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return reply({ error: "Sign in first." }, 401);

    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) {
      console.error("Reviewer function environment is incomplete.");
      return reply({ error: "Reviewer service is not configured." }, 503);
    }

    const userClient = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: authHeader } },
    });
    const token = authHeader.slice(7);
    const { data: authData, error: authError } = await userClient.auth.getUser(token);
    const user = authData.user;
    if (authError || !user) return reply({ error: "Session invalid. Sign in again." }, 401);
    if (!user.email_confirmed_at) return reply({ error: "Verified email required." }, 403);

    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: role, error: roleError } = await admin
      .schema("stromxearn_private")
      .from("reviewer_roles")
      .select("enabled")
      .eq("user_id", user.id)
      .maybeSingle();

    if (roleError) {
      console.error("Reviewer role lookup failed:", roleError.message);
      return reply({ error: "Could not verify reviewer access." }, 503);
    }
    if (!role?.enabled) return reply({ error: "Reviewer access is not enabled for this account." }, 403);

    if (req.method === "GET") {
      const { data, error } = await admin
        .from("stromxearn_submissions")
        .select("id, activity_id, title, content, created_at, status")
        .eq("status", "pending")
        .order("created_at", { ascending: true })
        .limit(50);
      if (error) {
        console.error("Reviewer queue read failed:", error.message);
        return reply({ error: "Could not load the review queue." }, 500);
      }
      return reply({ reviewer: true, submissions: data ?? [] });
    }

    const body = await req.json().catch(() => ({}));
    const submissionId = typeof body.submission_id === "string" ? body.submission_id : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionId)) {
      return reply({ error: "A valid submission ID is required." }, 400);
    }

    const { data: updated, error: updateError } = await admin
      .from("stromxearn_submissions")
      .update({ status: "reviewed", reviewed_at: new Date().toISOString(), reviewed_by: user.id })
      .eq("id", submissionId)
      .eq("status", "pending")
      .select("id, status, reviewed_at")
      .maybeSingle();

    if (updateError) {
      console.error("Submission review update failed:", updateError.message);
      return reply({ error: "Could not update this submission." }, 500);
    }
    if (!updated) return reply({ error: "This submission is no longer pending." }, 409);
    return reply({ reviewed: true, submission: updated });
  } catch (error) {
    console.error("Unexpected reviewer error:", error);
    return reply({ error: "Something went wrong. Please try again." }, 500);
  }
});
