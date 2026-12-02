import { drawIcon } from "../draw-icon";

// Built once at deploy time; the icon never changes between requests.
export const dynamic = "force-static";

export function GET() {
  return drawIcon(180);
}
