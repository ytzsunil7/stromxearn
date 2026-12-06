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

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return reply({ error: "Please sign in first." }, 401);
    const jwt = authHeader.slice(7);
    const url = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anonKey || !serviceKey) {
      console.error("Required Supabase function environment variables are missing.");
      return reply({ error: "The learning service is not configured yet." }, 503);
    }

    const userClient = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(jwt);
    if (userError || !userData.user) return reply({ error: "Your session is invalid. Please sign in again." }, 401);

    const body = await req.json().catch(() => ({}));
    if (body.activity_id !== "learn" || body.question_id !== "learn-basics-01" ||
        !Number.isInteger(body.answer_index) || body.answer_index < 0 || body.answer_index > 3) {
      return reply({ error: "That quiz submission is not valid." }, 400);
    }
    if (body.answer_index !== 1) {
      return reply({ correct: false, message: "Not quite. Review the lesson and try again." });
    }

    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: activity, error: activityError } = await admin
      .from("stromxearn_activities")
      .select("id, points, is_active")
      .eq("id", "learn")
      .eq("is_active", true)
      .maybeSingle();
    if (activityError || !activity) return reply({ error: "This activity is not available." }, 404);

    const { error: insertError } = await admin.from("stromxearn_point_events").insert({
      user_id: userData.user.id,
      activity_id: activity.id,
      points: activity.points,
      event_type: "activity_completion",
    });
    if (insertError?.code === "23505") {
      return reply({ correct: true, already_completed: true, message: "You have already completed this quiz." });
    }
    if (insertError) {
      console.error("Point event insert failed:", insertError.message);
      return reply({ error: "Your result could not be saved. Please try again later." }, 500);
    }
    return reply({ correct: true, awarded_points: activity.points, message: "Quiz completed. Your learning points were added." });
  } catch (error) {
    console.error("Unexpected quiz error:", error);
    return reply({ error: "Something went wrong. Please try again." }, 500);
  }
});
