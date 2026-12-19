import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site-config";

export const alt = "Midyat Muhabir — Midyat'ın Bağımsız, İlkeli ve Tarafsız Sesi";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0a0a0a",
          color: "#ffffff",
          padding: "56px 64px",
          border: "16px solid #ffffff",
        }}
      >
        {/* Üst Bant */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "3px solid #ffffff",
            paddingBottom: "20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "68px",
                height: "68px",
                backgroundColor: "#ffffff",
                color: "#0a0a0a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "34px",
                fontWeight: 900,
                letterSpacing: "-2px",
              }}
            >
              MM
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "4px", color: "#d4d4d4" }}>
                MİDYAT / MARDİN
              </span>
              <span style={{ fontSize: "16px", color: "#a3a3a3", letterSpacing: "2px" }}>
                BAĞIMSIZ DİJİTAL GAZETE
              </span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              color: "#0a0a0a",
              padding: "10px 22px",
              fontSize: "18px",
              fontWeight: 900,
              letterSpacing: "3px",
            }}
          >
            SON DAKİKA
          </div>
        </div>

        {/* Merkez Masthead */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "88px",
              fontWeight: 900,
              letterSpacing: "-2px",
              lineHeight: 1,
              color: "#ffffff",
            }}
          >
            MİDYAT MUHABİR
          </div>
          <div
            style={{
              fontSize: "30px",
              fontWeight: 400,
              color: "#e5e5e5",
              maxWidth: "960px",
            }}
          >
            {siteConfig.slogan}
          </div>
        </div>

        {/* Alt Şerit */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #404040",
            paddingTop: "20px",
            fontSize: "20px",
            color: "#d4d4d4",
            letterSpacing: "2px",
          }}
        >
          <span>GÜNDEM • YEREL • ASAYİŞ • EKONOMİ • YAZARLAR</span>
          <span style={{ color: "#ffffff", fontWeight: 900 }}>midyatmuhabir.com</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
