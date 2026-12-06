import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const reply = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors });

const allowedActivities = new Set(["idea", "plan", "kind"]);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return reply({ error: "Please sign in first." }, 401);

    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) {
      console.error("Required Supabase function environment variables are missing.");
      return reply({ error: "The submission service is not configured yet." }, 503);
    }

    const userClient = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: authHeader } },
    });
    const jwt = authHeader.slice(7);
    const { data: userData, error: userError } = await userClient.auth.getUser(jwt);
    if (userError || !userData.user) return reply({ error: "Your session is invalid. Please sign in again." }, 401);
    if (!userData.user.email_confirmed_at) {
      return reply({ error: "Please verify your email before submitting work." }, 403);
    }

    const body = await req.json().catch(() => ({}));
    const activityId = typeof body.activity_id === "string" ? body.activity_id : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";

    if (!allowedActivities.has(activityId) ||
        title.length < 3 || title.length > 80 ||
        content.length < 20 || content.length > 1500) {
      return reply({ error: "Check the activity, title (3–80 characters), and response (20–1,500 characters)." }, 400);
    }

    // Keep the private practice queue free of obvious contact details and external links.
    const contactPattern = /(https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\s().-]*){9,})/i;
    if (contactPattern.test(title) || contactPattern.test(content)) {
      return reply({ error: "Please remove links and personal contact details before submitting." }, 400);
    }

    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: activity, error: activityError } = await admin
      .from("stromxearn_activities")
      .select("id, category, is_active")
      .eq("id", activityId)
      .eq("is_active", true)
      .maybeSingle();
    if (activityError || !activity || !["Creative", "Community"].includes(activity.category)) {
      return reply({ error: "This practice activity is not available." }, 404);
    }

    const { data: submission, error: insertError } = await admin
      .from("stromxearn_submissions")
      .insert({
        user_id: userData.user.id,
        activity_id: activity.id,
        title,
        content,
        status: "pending",
      })
      .select("id, status, created_at")
      .single();

    if (insertError || !submission) {
      console.error("Practice submission insert failed:", insertError?.message);
      return reply({ error: "Your submission could not be saved. Please try again later." }, 500);
    }

    return reply({
      submitted: true,
      status: submission.status,
      created_at: submission.created_at,
      message: "Saved privately for review. This does not award points.",
    });
  } catch (error) {
    console.error("Unexpected submission error:", error);
    return reply({ error: "Something went wrong. Please try again." }, 500);
  }
});
