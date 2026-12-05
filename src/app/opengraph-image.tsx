import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export const alt = "Akindu Himan — AI & Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(<div style={{ background: "#222222", color: "#f6f6f4", width: "100%", height: "100%", padding: "75px", display: "flex", flexDirection: "column", justifyContent: "center", fontFamily: "sans-serif" }}><div style={{ fontSize: 20, color: "#a4f4ba", marginBottom: 38 }}>AI · Software · Research</div><div style={{ display: "flex", fontSize: 85, fontWeight: 700 }}>Hi I’m <span style={{ border: "2px solid #39aafa", marginLeft: 22, padding: "0 12px" }}>Akindu</span></div><div style={{ fontSize: 85, fontWeight: 700 }}>Himan.</div><div style={{ fontSize: 26, color: "#c1c1c1", marginTop: 32 }}>Thoughtful engineering. Intelligent possibilities.</div><div style={{ height: 8, background: "linear-gradient(90deg, #a4f4ba, #39aafa)", marginTop: 55, width: "100%" }} /></div>, size);
}
