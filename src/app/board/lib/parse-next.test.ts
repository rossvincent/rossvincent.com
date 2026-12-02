import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { parseNext } from "./parse-next.ts";

// The one-thing block is written by Claude into ACTIVE.md with the
// next-thing skill. scripts/board-build.py reads it for the claude.ai
// board; this reads it for the website board. The two must agree, so the
// last test compares them on the real file.

const id = (thing: string) =>
  "n" + createHash("sha1").update(thing.toLowerCase(), "utf8").digest("hex").slice(0, 10);

const BLOCK = `
Some text before.

<!-- board:next -->
- **Picked:** 2026-12-01T12:14
- **Thing:** Ring the first venue on the list
  - **Why:** It is the first step of the [[example-plan-2026-01-01|example plan]].
  - **Done means:** The call has been made.
  - **About:** 20 minutes
- **Thing:** Ask the supplier for a date
  - **Kind:** question
  - **Why:** No reply for two weeks.
  - **Done means:** The message has gone.
  - **About:** 10 minutes
  - **Since:** 2026-11-28
<!-- /board:next -->

Some text after.
`;

test("reads the picked time and each pick with its fields", () => {
  const out = parseNext(BLOCK);
  assert.ok(out);
  assert.equal(out.picked, "2026-12-01T12:14");
  assert.equal(out.picks.length, 2);
  assert.deepEqual(out.picks[0], {
    id: id("Ring the first venue on the list"),
    kind: "do",
    thing: "Ring the first venue on the list",
    why: "It is the first step of the example plan.",
    done: "The call has been made.",
    about: "20 minutes",
    since: "",
  });
  assert.equal(out.picks[1].kind, "question");
  assert.equal(out.picks[1].since, "2026-11-28");
});

test("returns null when there is no block", () => {
  assert.equal(parseNext("# ACTIVE.md\n\nNo block here."), null);
});

test("returns null when the block has no Thing", () => {
  assert.equal(parseNext("<!-- board:next -->\n- **Picked:** 2026-12-01T12:14\n<!-- /board:next -->"), null);
});

test("keeps only the first three picks", () => {
  const four = ["One", "Two", "Three", "Four"].map((t) => `- **Thing:** ${t}`).join("\n");
  const out = parseNext(`<!-- board:next -->\n${four}\n<!-- /board:next -->`);
  assert.deepEqual(out?.picks.map((p) => p.thing), ["One", "Two", "Three"]);
});

test("shows an unknown Kind as a task, and drops a Picked that is not a date", () => {
  const out = parseNext(
    "<!-- board:next -->\n- **Picked:** yesterday\n- **Thing:** Do it\n  - **Kind:** maybe\n<!-- /board:next -->"
  );
  assert.equal(out?.picked, "");
  assert.equal(out?.picks[0].kind, "do");
});

const MYOS = path.join(homedir(), "MyOS");
const ACTIVE_PATH = path.join(MYOS, "ACTIVE.md");
const SCRIPT_PATH = path.join(MYOS, "scripts", "board-build.py");
const canRun = existsSync(ACTIVE_PATH) && existsSync(SCRIPT_PATH);

test(
  "parseNext matches scripts/board-build.py on the real ACTIVE.md",
  { skip: !canRun && "MyOS repo not found alongside this one" },
  () => {
    const ours = parseNext(readFileSync(ACTIVE_PATH, "utf8"));
    const pyOut = execFileSync("python3", [SCRIPT_PATH, "--print"], { encoding: "utf8" });
    const py = JSON.parse(pyOut.slice(pyOut.indexOf("{"), pyOut.lastIndexOf("}") + 1));
    assert.deepEqual(ours, py.next ?? null);
  }
);
