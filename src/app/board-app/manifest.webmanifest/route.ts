// The description file that lets the iPhone and the Mac install the board
// as an app. Only the board's pages link to it. It holds no private
// information, because anyone can fetch it.
export const dynamic = "force-static";

const manifest = {
  name: "Board",
  short_name: "Board",
  description: "A private board. Sign in to see it.",
  id: "/board",
  start_url: "/board",
  scope: "/board",
  display: "standalone",
  background_color: "#0d1113",
  theme_color: "#0d1113",
  icons: [
    { src: "/board-app/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/board-app/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
  ],
};

export function GET() {
  return new Response(JSON.stringify(manifest), {
    headers: {
      "Content-Type": "application/manifest+json",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
