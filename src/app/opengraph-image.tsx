import { ImageResponse } from "next/og";

export const alt = "Ichsan Fachri Siroj — Solution Architect & WebGIS Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column",
          justifyContent: "center", padding: 80, background: "#000000", color: "#ededed",
        }}
      >
        <div style={{ display: "flex", fontSize: 88, fontWeight: 500, letterSpacing: "-0.05em", lineHeight: 1.05 }}>
          Ichsan Fachri Siroj
        </div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 24, color: "#52a8ff", fontWeight: 400 }}>
          Solution Architect · Full-Stack · WebGIS Developer
        </div>
        <div style={{ display: "flex", fontSize: 28, marginTop: 40, color: "#a1a1a1" }}>ichsanfachri.my.id</div>
      </div>
    ),
    size,
  );
}
