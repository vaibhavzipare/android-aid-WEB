import { ImageResponse } from "next/og";
import { CATEGORY_LABELS } from "@/lib/diagnosis/types";
import { LOGO_DATA_URL } from "@/lib/brand-logo";
import { getErrorWithRelated } from "@/lib/errors-repo";

export const alt = "Android error fix";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: { slug: string } }) {
  const found = await getErrorWithRelated(params.slug);
  const title = found?.error.title ?? "Android error";
  const category = found ? CATEGORY_LABELS[found.error.category] : "Android Aid";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#0f0f11", color: "#f4f4f5" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 32, color: "#8fc977" }}>Android Aid · {category}</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO_DATA_URL} width={110} height={110} alt="" />
        </div>
        <div style={{ display: "flex", fontSize: title.length > 40 ? 64 : 80, fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
        <div style={{ display: "flex", fontSize: 32, color: "#a1a1aa" }}>Cause and step-by-step fix</div>
      </div>
    ),
    { ...size },
  );
}
