import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#0a0a0a",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "14px",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            border: "6px solid #ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            fontSize: "104px",
            fontWeight: 900,
            fontFamily: "Georgia, serif",
          }}
        >
          M
        </div>
      </div>
    ),
    { ...size }
  );
}
