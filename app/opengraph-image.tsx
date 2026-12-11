import { ImageResponse } from "next/og";
import { LOGO_DATA_URL } from "@/lib/brand-logo";

export const alt = "Android Aid: fix Android errors faster";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#0f0f11", color: "#f4f4f5" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 36, color: "#8fc977", marginBottom: 36 }}>Android Aid</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 700, lineHeight: 1.1, maxWidth: 680 }}>Paste your Android error. Get a clear step-by-step fix.</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO_DATA_URL} width={300} height={300} alt="" />
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#a1a1aa", marginTop: 36 }}>Gradle, Logcat, dependency, manifest and runtime errors</div>
      </div>
    ),
    { ...size },
  );
}
