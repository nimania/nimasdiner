import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SECTIONS, QUESTIONS, MENU_ITEMS } from "../menu-lab/georgian/data.mjs";
import { num, analysis } from "../menu-lab/engine.mjs";

assert.equal(SECTIONS.length, 10, "The client form must preserve ten questionnaire sections.");
assert.equal(QUESTIONS.length, 142, "The client form must preserve all 142 questions.");
assert.equal(new Set(QUESTIONS.map(question => question.id)).size, QUESTIONS.length, "Question IDs must be unique.");
assert.equal(MENU_ITEMS.length, 34, "The initial menu snapshot must contain 34 products.");
assert.equal(new Set(MENU_ITEMS.map(item => item.id)).size, MENU_ITEMS.length, "Menu item IDs must be unique.");
assert.equal(num("۲٬۸۰۰٬۰۰۰"), 2800000, "Persian digits and separators must parse.");
assert.equal(MENU_ITEMS.find(item => item.id === "coke-can").price, 92550, "Rial-to-toman conversion must preserve the exact can price.");

const intakeHtml = readFileSync(new URL("../menu-lab/georgian/index.html", import.meta.url), "utf8");
const intakeApp = readFileSync(new URL("../menu-lab/georgian/app.mjs", import.meta.url), "utf8");
const workspaceHtml = readFileSync(new URL("../menu-lab/georgian/workspace/index.html", import.meta.url), "utf8");
const workspaceApp = readFileSync(new URL("../menu-lab/georgian/workspace/app.mjs", import.meta.url), "utf8");
const menuLabHtml = readFileSync(new URL("../menu-lab/index.html", import.meta.url), "utf8");

assert.match(intakeHtml, /name="robots" content="noindex,nofollow,noarchive"/, "The client route must remain unindexed.");
assert.match(intakeHtml, /connect-src 'none'/, "The static intake page must not send data to third-party endpoints.");
assert.match(intakeHtml, /id="questions-container"/, "The one-page form must render the full questionnaire.");
assert.match(intakeHtml, /id="products-container"/, "The one-page form must capture product-level data.");
assert.match(intakeHtml, /id="diagnostic-preview"/, "The one-page form must expose diagnostic preview.");
assert.doesNotMatch(intakeHtml, /\son[a-z]+\s*=/i, "The client page must not use inline event handlers.");
assert.match(intakeApp, /schema: "nima-diner-client-intake"/, "The export must use a versioned intake schema.");
assert.match(intakeApp, /function diagnose\(\)/, "The intake must diagnose data gaps and inconsistencies.");
assert.match(intakeApp, /function exportJson\(\)/, "The manager must be able to export a structured JSON file.");
assert.match(intakeApp, /softwareBacklog/, "The export must include software discovery findings.");
assert.match(intakeApp, /function exportProductsCsv\(\)/, "The manager must be able to export product data as CSV.");
assert.match(workspaceHtml, /intake-import-btn/, "The consultant workspace must expose intake import.");
assert.match(workspaceApp, /async function importIntake\(file\)/, "The consultant workspace must import the manager's JSON file.");
assert.match(workspaceApp, /function renderDiagnostics\(\)/, "The consultant workspace must display diagnostics and software needs.");
assert.match(menuLabHtml, /فضای مشاور و تحلیل پاسخ‌ها/, "The menu lab must link to the consultant workspace.");

const comparable = [
  {group:"سینی اشتراکی",price:1000,cost:400,qty:80},
  {group:"سینی اشتراکی",price:900,cost:700,qty:20}
];
assert.equal(analysis(comparable).get(0).kind, "ستاره");
assert.equal(analysis(comparable).get(1).kind, "ضعیف");

console.log("Georgian one-page client intake, export, diagnostics and consultant import tests passed.");
