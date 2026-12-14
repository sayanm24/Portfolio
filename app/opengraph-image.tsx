import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/data/site";

export const alt = `${site.name}: Software Developer & UI/UX Designer portfolio`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const anton = await readFile(join(process.cwd(), "assets/fonts/Anton-Regular.ttf"));
const portrait = await readFile(join(process.cwd(), "public", site.portrait.src), "base64");

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#100e0d", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            top: 18,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            fontFamily: "Anton",
            fontSize: 268,
            lineHeight: 1,
            color: "#dcc4a3",
            letterSpacing: -2,
          }}
        >
          PORTFOLIO
        </div>
        <div style={{ position: "absolute", left: 410, top: 250, width: 380, height: 380, borderRadius: 999, background: "#57231f" }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:image/png;base64,${portrait}`}
          width={330}
          height={421}
          style={{ position: "absolute", left: 435, bottom: 0 }}
          alt=""
        />
        <div style={{ position: "absolute", left: 56, bottom: 60, display: "flex", flexDirection: "column", color: "#dcc4a3" }}>
          <div style={{ fontFamily: "Anton", fontSize: 54, lineHeight: 1 }}>UI / UX / WEB</div>
          <div style={{ fontSize: 20, letterSpacing: 4, marginTop: 14, color: "#b4a693" }}>SOFTWARE ENGINEERING</div>
        </div>
        <div style={{ position: "absolute", right: 56, bottom: 60, display: "flex", flexDirection: "column", alignItems: "flex-end", color: "#dcc4a3" }}>
          <div style={{ fontFamily: "Anton", fontSize: 64, lineHeight: 1 }}>SAYAN MAHATA</div>
          <div style={{ fontSize: 20, letterSpacing: 4, marginTop: 14, color: "#d66a5e" }}>DEVELOPER · DESIGNER</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Anton", data: anton, style: "normal", weight: 400 }] },
  );
}
