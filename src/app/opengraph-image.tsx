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
          justifyContent: "center", padding: 80, background: "linear-gradient(180deg, #1d1272, #07144b)", color: "#f1f3ff",
        }}
      >
        <div style={{ display: "flex", fontSize: 88, fontWeight: 800, lineHeight: 1.05 }}>
          Ichsan Fachri Siroj
        </div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 24, color: "#b6a1ff", fontWeight: 700 }}>
          Solution Architect · Full-Stack · WebGIS Developer
        </div>
        <div style={{ display: "flex", fontSize: 28, marginTop: 40, color: "#b9c2ea" }}>ichsanfachri.my.id</div>
      </div>
    ),
    size,
  );
}
