import { ImageResponse } from "next/og";

// The board's app icon: one teal dot on the board's dark ground, for the
// one thing the app opens on. Drawn in code so every size matches, and
// served outside /board so the phone can fetch it without signing in.
// The dot sits well inside the middle 80%, so Android can crop it to a
// circle or a rounded square without clipping it.
export function drawIcon(size: number): ImageResponse {
  const dot = Math.round(size * 0.34);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0d1113",
        }}
      >
        <div
          style={{
            width: dot,
            height: dot,
            borderRadius: dot,
            background: "#4fb9c0",
          }}
        />
      </div>
    ),
    {
      width: size,
      height: size,
      headers: { "Cache-Control": "public, max-age=86400" },
    }
  );
}
