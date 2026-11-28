import { ImageResponse } from "next/og";
import { displayUrl, profile } from "@/content/profile";
import { fontList, googleFont } from "./_meta/font";

export const alt = `${profile.name}: ${profile.hero.headline} ${profile.hero.headlineAccent}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BG = "#090a0f";
const FG = "#eef0f7";
const MUT = "#9ba1b6";
const V = "#8b6cff";
const C = "#ff7a4d";

export default async function OpengraphImage() {
  const { hero, name, links } = profile;
  const [display, mono, body] = await Promise.all([
    googleFont("Bricolage Grotesque", 700, { opsz: 96 }),
    googleFont("Geist Mono", 500),
    googleFont("Geist", 500),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: BG,
          backgroundImage: [
            "radial-gradient(circle at 12% 8%, rgba(139,108,255,0.38), transparent 50%)",
            "radial-gradient(circle at 92% 95%, rgba(255,122,77,0.3), transparent 50%)",
          ].join(", "),
          color: FG,
          fontFamily: body ? "Geist" : "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontFamily: mono ? "Geist Mono" : "monospace",
            fontSize: 24,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: MUT,
          }}
        >
          {hero.eyebrow.join(" · ")}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: display ? "Bricolage" : "sans-serif",
            fontWeight: 700,
            fontSize: 92,
            lineHeight: 1.02,
            letterSpacing: "-0.03em",
          }}
        >
          <span style={{ maxWidth: 780 }}>{hero.headline}</span>
          <span
            style={{
              backgroundImage: `linear-gradient(90deg, ${V}, ${C})`,
              alignSelf: "flex-start",
              backgroundClip: "text",
              color: "transparent",
              paddingBottom: 8,
            }}
          >
            {hero.headlineAccent}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 30 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 9999,
                backgroundImage: `linear-gradient(135deg, ${V}, ${C})`,
              }}
            />
            <span style={{ fontFamily: display ? "Bricolage" : "sans-serif", fontWeight: 700 }}>{name}</span>
          </div>
          <span style={{ color: MUT }}>{displayUrl(links.site)}</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fontList(["Bricolage", display, 700], ["Geist Mono", mono, 500], ["Geist", body, 500]),
    },
  );
}
