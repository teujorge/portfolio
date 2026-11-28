import { ImageResponse } from "next/og";
import { fontList, googleFont } from "./font";

/** The "mj" mark: bold lowercase letters on a dark rounded square with a violet to coral edge. */
export async function markImage(size: number, { rounded = true }: { rounded?: boolean } = {}) {
  const bricolage = await googleFont("Bricolage Grotesque", 800, { text: "mj", opsz: 96 });
  const radius = rounded ? Math.round(size * 0.22) : 0;
  const edge = Math.max(1, Math.round(size * 0.045));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: edge,
          borderRadius: radius,
          backgroundImage: "linear-gradient(135deg, #8b6cff, #ff7a4d)",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: Math.max(0, radius - edge),
            backgroundColor: "#090a0f",
            backgroundImage:
              "radial-gradient(circle at 20% 0%, rgba(139,108,255,0.45), transparent 60%), radial-gradient(circle at 100% 100%, rgba(255,122,77,0.35), transparent 55%)",
            color: "#eef0f7",
            fontFamily: bricolage ? "Bricolage" : "sans-serif",
            fontWeight: 800,
            fontSize: size * 0.56,
            letterSpacing: -size * 0.03,
            lineHeight: 1,
            paddingBottom: size * 0.06,
          }}
        >
          mj
        </div>
      </div>
    ),
    { width: size, height: size, fonts: fontList(["Bricolage", bricolage, 800]) },
  );
}
