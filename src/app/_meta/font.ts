type Weight = 400 | 500 | 600 | 700 | 800;

/**
 * Fetches a static TTF from Google Fonts for next/og. The css2 API serves TTF when the
 * user agent is not a modern browser. Pass `text` to get a small subset with only those glyphs.
 * Returns null when offline, so callers can fall back to the default font.
 */
export async function googleFont(
  family: string,
  weight: Weight,
  { text, opsz }: { text?: string; opsz?: number } = {},
): Promise<ArrayBuffer | null> {
  const axes = opsz ? `opsz,wght@${opsz},${weight}` : `wght@${weight}`;
  const params = new URLSearchParams({ family: `${family}:${axes}` });
  if (text) params.set("text", text);
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?${params}`, {
      headers: { "User-Agent": "og-image-builder" },
    }).then((r) => (r.ok ? r.text() : ""));
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

type FontEntry = { name: string; data: ArrayBuffer; weight: Weight; style: "normal" };

/** Builds the `fonts` option for ImageResponse, skipping any font that failed to load. */
export function fontList(...fonts: [string, ArrayBuffer | null, Weight][]): FontEntry[] {
  return fonts.flatMap(([name, data, weight]) => (data ? [{ name, data, weight, style: "normal" as const }] : []));
}
