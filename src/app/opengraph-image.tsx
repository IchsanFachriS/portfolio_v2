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
          justifyContent: "center", padding: 80, background: "#fff8ec", color: "#16122b",
        }}
      >
        <div
          style={{
            display: "flex", alignSelf: "flex-start", background: "#ffd23f", border: "4px solid #16122b",
            borderRadius: 20, padding: "10px 28px", fontSize: 40, fontWeight: 700, boxShadow: "8px 8px 0 #16122b",
          }}
        >
          {"<ichsan />"}
        </div>
        <div style={{ display: "flex", fontSize: 88, fontWeight: 800, marginTop: 48, lineHeight: 1.05 }}>
          Ichsan Fachri Siroj
        </div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 24, color: "#6c47ff", fontWeight: 700 }}>
          Solution Architect · Full-Stack · WebGIS Developer
        </div>
        <div style={{ display: "flex", fontSize: 28, marginTop: 40, color: "#4d4869" }}>ichsanfachri.my.id</div>
      </div>
    ),
    size,
  );
}
