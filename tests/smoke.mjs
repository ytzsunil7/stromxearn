import assert from "node:assert/strict";
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const reviewer = readFileSync(new URL("../supabase/functions/stromxearn-review-queue/index.ts", import.meta.url), "utf8");

for (const id of ["authForm", "home", "activities", "rewards", "history", "admin", "quizModal", "quizSubmit", "practiceModal", "practiceDraft", "practiceSave", "practiceSubmit", "practiceSubmissionTitle", "submission-history", "reviewerStatus", "reviewerQueue", "refreshReviewerQueue"]) {
  assert.match(html, new RegExp(`id=["']${id}["']`), `Missing required UI element: ${id}`);
}
assert.match(html, /sb_publishable_[A-Za-z0-9_-]+/, "A public publishable key should be configured");
assert.doesNotMatch(html, /sb_secret_|service_role|SUPABASE_SERVICE_ROLE_KEY/, "A server secret must never appear in browser code");
assert.match(html, /functions\\.invoke\\('stromxearn-quiz-submit'/, "The quiz must use the server function");
assert.match(html, /functions\\.invoke\\('stromxearn-practice-submit'/, "Practice submissions must use the private server endpoint");
assert.match(html, /from\\('stromxearn_submissions'\\)/, "Submission history must load from the private table");
assert.match(html, /Pending review/, "Submission history must show review state");
assert.match(html, /Submitted privately for review\\. No points were awarded\\./, "Practice submission must not promise points");
assert.match(html, /learning points were added|learning pts/i, "Learning progress UI should be present");
assert.match(html, /PASSWORD_RECOVERY/, "Password recovery event must be handled");
assert.match(html, /passwordRecoveryMode/, "Password recovery UI state must persist through session refresh");
assert.match(html, /updateUser\\(\\{password\\}\\)/, "Password reset must update the authenticated user");
assert.match(html, /localStorage\\.setItem\\(/, "Creative drafts must save locally");
assert.match(html, /Practice.*no points/, "Practice activities must not imply automatic points");
assert.match(html, /No reward can currently be redeemed|No cash payouts/i, "Rewards must remain disabled");
assert.match(html, /functions\\.invoke\\('stromxearn-review-queue'/, "Reviewer queue must use the protected server function");
assert.match(html, /Mark reviewed/, "Reviewer can mark pending work reviewed");
assert.match(reviewer, /auth\\.getUser\\(token\\)/, "Reviewer endpoint must validate the bearer token with Auth");
assert.match(reviewer, /email_confirmed_at/, "Reviewer endpoint must require verified email");
assert.match(reviewer, /schema\\("stromxearn_private"\\)/, "Reviewer roles must be read from the private schema");
assert.match(reviewer, /if \\(!role\\?\\.enabled\\)/, "Reviewer endpoint must deny accounts without an enabled role");
assert.match(reviewer, /limit\\(50\\)/, "Reviewer queue must have a bounded result size");
assert.match(reviewer, /eq\\("status", "pending"\\)/, "Only pending submissions may be reviewed");
assert.match(reviewer, /reviewed_by: user\\.id/, "Review action must record the reviewer identity");
assert.doesNotMatch(reviewer, /SUPABASE_SERVICE_ROLE_KEY\\s*=|serviceKey\\s*:\s*["'][^"']+["']/, "Service role key must never be hard-coded");
assert.match(sw, /stromxearn-v7/, "Service worker cache must be versioned for this release");

const scriptMatch = html.match(/<script type="module">([\\s\\S]*?)<\\/script>/);
assert.ok(scriptMatch, "Module script must exist");
const temp = new URL("./.tmp-index-module.mjs", import.meta.url);
writeFileSync(temp, scriptMatch[1]);
const syntax = spawnSync(process.execPath, ["--check", temp.pathname], { encoding: "utf8" });
unlinkSync(temp);
assert.equal(syntax.status, 0, `Frontend JavaScript syntax check failed:\\n${syntax.stderr}`);

console.log("STROMXEARN smoke tests passed.");
