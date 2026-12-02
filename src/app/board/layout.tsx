import type { Metadata, Viewport } from "next";

// Makes the board installable as an app on the iPhone home screen and the
// Mac dock. It sits on this layout so the login page carries it too: an app
// opened without a session lands there first.
//
// The description file and icons are served from /board-app, outside
// /board, because the proxy sends anything under /board without a session
// to the login page, and the phone fetches these without the cookie.
// Only the board links to them, so the public site never offers itself as
// an app.
export const metadata: Metadata = {
  manifest: "/board-app/manifest.webmanifest",
  icons: {
    icon: [{ url: "/board-app/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/board-app/icon-180.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Board",
    statusBarStyle: "black",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d1113",
};

export default function BoardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
