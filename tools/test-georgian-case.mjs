import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SECTIONS, QUESTIONS, MENU_ITEMS } from "../menu-lab/georgian/data.mjs";
import { num, analysis } from "../menu-lab/engine.mjs";

assert.equal(SECTIONS.length, 10, "The case questionnaire must contain ten sections.");
assert.equal(QUESTIONS.length, 142, "The case questionnaire must preserve all 142 questions.");
assert.equal(new Set(QUESTIONS.map(question => question.id)).size, QUESTIONS.length, "Question IDs must be unique.");
assert.equal(MENU_ITEMS.length, 34, "The initial menu snapshot must contain 34 products.");
assert.equal(new Set(MENU_ITEMS.map(item => item.id)).size, MENU_ITEMS.length, "Menu item IDs must be unique.");
assert.equal(num("۲٬۸۰۰٬۰۰۰"), 2800000, "Persian digits and separators must parse.");
assert.equal(MENU_ITEMS.find(item => item.id === "coke-can").price, 92550, "Rial-to-toman conversion must preserve the exact can price.");

const html = readFileSync(new URL("../menu-lab/georgian/index.html", import.meta.url), "utf8");
assert.match(html, /name="robots" content="noindex,nofollow,noarchive"/, "The client case route must remain unindexed.");
assert.match(html, /Content-Security-Policy/, "The case page must retain its restrictive content policy.");
assert.doesNotMatch(html, /\son[a-z]+\s*=/i, "The page must not use inline event handlers.");

const comparable = [
  {group:"سینی اشتراکی",price:1000,cost:400,qty:80},
  {group:"سینی اشتراکی",price:900,cost:700,qty:20}
];
assert.equal(analysis(comparable).get(0).kind, "ستاره");
assert.equal(analysis(comparable).get(1).kind, "ضعیف");

console.log("Georgian case questionnaire, menu snapshot and privacy tests passed.");
