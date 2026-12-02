// Port of parse_next in ~/MyOS/scripts/board-build.py. That script is the
// tested reference, and parse-next.test.ts checks the two agree on the real
// ACTIVE.md. The block is written by Claude with MyOS's next-thing skill:
//
//   <!-- board:next -->
//   - **Picked:** 2026-10-08T16:00
//   - **Thing:** the action, verb first
//     - **Kind:** question            (optional; default 'do')
//     - **Why:** / **Done means:** / **About:** / **Since:**
//   <!-- /board:next -->

import { createHash } from "node:crypto";
import { clean } from "./md.ts";

export interface Pick {
  id: string;
  kind: "do" | "question";
  thing: string;
  why: string;
  done: string;
  about: string;
  since: string;
}

export interface NextData {
  picked: string;
  picks: Pick[];
}

const FIELDS: Record<string, keyof Pick> = {
  kind: "kind",
  why: "why",
  "done means": "done",
  about: "about",
  since: "since",
};

const MAX_PICKS = 3;

// Same words, same id, so a press on the claude.ai board can be matched to
// its pick if presses ever reach this page.
function pickId(thing: string): string {
  return "n" + createHash("sha1").update(thing.toLowerCase(), "utf8").digest("hex").slice(0, 10);
}

export function parseNext(text: string): NextData | null {
  const m = text.match(/<!-- board:next -->([\s\S]*?)<!-- \/board:next -->/);
  if (!m) return null;

  let picked = "";
  const picks: Pick[] = [];

  for (const line of m[1].split("\n")) {
    const f = line.match(/^\s*-\s*\*\*(.+?):\*\*\s*(.*)$/);
    if (!f) continue;
    const key = f[1].trim().toLowerCase();
    const val = clean(f[2]);

    if (key === "picked") {
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(val)) picked = val;
    } else if (key === "thing") {
      picks.push({ id: pickId(val), kind: "do", thing: val, why: "", done: "", about: "", since: "" });
    } else if (key in FIELDS && picks.length) {
      const last = picks[picks.length - 1] as unknown as Record<string, string>;
      last[FIELDS[key]] = val;
    }
  }

  if (!picks.length) return null;

  const kept = picks.slice(0, MAX_PICKS);
  for (const p of kept) {
    if (p.kind !== "do" && p.kind !== "question") p.kind = "do";
  }
  return { picked, picks: kept };
}
