import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { LESSON } from "../public/proposal/js/lesson-data.js";

const read = (path) => readFileSync(new URL(`../public/proposal/${path}`, import.meta.url), "utf8");
const oldPage = read("old/index.html");
const newPage = read("new/index.html");
const listItems = (section) => oldPage.split(`<section class="${section}"`)[1].split("</section>")[0].match(/<li>.*<\/li>/g);

test("every problem on the old page has a proposed fix", () => {
  assert.equal(listItems("problems").length, listItems("fixes").length);
});

test("every fix links to a screen the new lesson has", () => {
  const app = read("js/app.js");
  for (const item of listItems("fixes")) {
    const screen = item.match(/href="\/proposal\/new#(\w+)"/)?.[1];
    assert.ok(screen && app.includes(`  ${screen}: { mount`), item);
  }
});

test("links within the old page scroll to something on it", () => {
  const targets = [...oldPage.matchAll(/href="#([\w-]+)"/g)].map(([, id]) => id);
  assert.ok(targets.length > 0);
  for (const id of targets) assert.ok(oldPage.includes(`id="${id}"`), id);
});

test("the page title and the lesson's opening page agree", () => {
  assert.ok(newPage.includes(`<title>Lesson ${LESSON.number}: ${LESSON.title}</title>`));
});
