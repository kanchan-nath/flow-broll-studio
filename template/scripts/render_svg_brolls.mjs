import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const templateDir = path.resolve(__dirname, "..");
const repoRoot = path.resolve(templateDir, "..");
const specsPath = path.join(templateDir, "src", "remaining", "remaining_broll_specs.json");
const audioDir = path.join(templateDir, "public", "audio");
const batchOutputDir = path.join(repoRoot, "batch_output");

const args = new Set(process.argv.slice(2));
const isTestQa = args.has("--test-qa");
const timelineArg = process.argv.find((a) => a.startsWith("--timeline="))?.split("=")[1] || null;
const workersArg = Number(process.argv.find((a) => a.startsWith("--workers="))?.split("=")[1] || 4);

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const wrapLines = (text, maxChars = 22) => {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [""];
  const lines = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    if ((cur + " " + words[i]).length <= maxChars) {
      cur += " " + words[i];
    } else {
      lines.push(cur);
      cur = words[i];
    }
  }
  lines.push(cur);
  return lines;
};

// Render headline SVG <text> with exact accentWord highlight and clean line wrapping
const renderHeadlineSvg = ({
  text,
  accentWord,
  x,
  y,
  fontSize = 86,
  lineHeight = 1.1,
  fontFamily = "Helvetica Neue, Arial, sans-serif",
  fontWeight = "800",
  fontStyle = "normal",
  fill = "#111111",
  accentFill = "#E73C3A",
  accentFontFamily = null,
  accentFontStyle = null,
  anchor = "middle",
  maxChars = 22,
  uppercase = false,
  rotate = 0,
}) => {
  const raw = uppercase ? String(text || "").toUpperCase() : String(text || "");
  const acc = uppercase ? String(accentWord || "").toUpperCase().trim() : String(accentWord || "").trim();
  const lines = wrapLines(raw, maxChars);
  const actualFontSize = lines.length >= 3 ? Math.round(fontSize * 0.84) : fontSize;
  const lh = Math.round(actualFontSize * lineHeight);
  const startY = y - ((lines.length - 1) * lh) / 2;

  const tspanLine = (line) => {
    if (!acc) return esc(line);
    const idx = line.toLowerCase().indexOf(acc.toLowerCase());
    if (idx === -1) {
      // Try matching first word of multi-word accent if split across lines
      const accWords = acc.split(/\s+/).filter(Boolean);
      for (const aw of accWords) {
        if (aw.length < 2) continue;
        const wi = line.toLowerCase().indexOf(aw.toLowerCase());
        if (wi !== -1) {
          const b = line.slice(0, wi);
          const m = line.slice(wi, wi + aw.length);
          const a = line.slice(wi + aw.length);
          const af = accentFontFamily ? ` font-family="${esc(accentFontFamily)}"` : "";
          const as = accentFontStyle ? ` font-style="${accentFontStyle}"` : "";
          return `${esc(b)}<tspan fill="${accentFill}"${af}${as}>${esc(m)}</tspan>${esc(a)}`;
        }
      }
      return esc(line);
    }
    const b = line.slice(0, idx);
    const m = line.slice(idx, idx + acc.length);
    const a = line.slice(idx + acc.length);
    const af = accentFontFamily ? ` font-family="${esc(accentFontFamily)}"` : "";
    const as = accentFontStyle ? ` font-style="${accentFontStyle}"` : "";
    return `${esc(b)}<tspan fill="${accentFill}"${af}${as}>${esc(m)}</tspan>${esc(a)}`;
  };

  const tr = rotate ? ` transform="rotate(${rotate} ${x} ${y})"` : "";
  return lines
    .map(
      (line, idx) =>
        `<text x="${x}" y="${Math.round(startY + idx * lh)}" text-anchor="${anchor}" fill="${fill}" font-family="${esc(
          fontFamily
        )}" font-size="${actualFontSize}" font-weight="${fontWeight}" font-style="${fontStyle}"${tr}>${tspanLine(
          line
        )}</text>`
    )
    .join("\n");
};

// ═════════════════════════════════════════════════════════════════════════════
// BESPOKE 2.5D / GRAYSCALE / FLAT SVG PROP ART
// ═════════════════════════════════════════════════════════════════════════════
const PALETTES = {
  purple: { mainA: "#A245E8", mainB: "#7818C0", mainC: "#4E0B85", side: "#5A1196", accent: "#E0B8FF", stroke: "#3D076B", glassA: "#E7C6FF", glassB: "#9A52D8" },
  gray: { mainA: "#E8E6E4", mainB: "#B5B2AF", mainC: "#757270", side: "#686563", accent: "#FFFFFF", stroke: "#262423", glassA: "#F4F3F2", glassB: "#9C9895" },
  mono: { mainA: "#F2F0EC", mainB: "#BDBAB4", mainC: "#696763", side: "#575552", accent: "#FFFFFF", stroke: "#22211F", glassA: "#F7F5F0", glassB: "#9B9892" },
  offwhite: { mainA: "#DCDAE0", mainB: "#9D9A9F", mainC: "#535055", side: "#3E3C40", accent: "#C8202A", stroke: "#141416", glassA: "#ECEAEF", glassB: "#89868B" },
  dark: { mainA: "#36383E", mainB: "#1F2024", mainC: "#111214", side: "#16171A", accent: "#FF0708", stroke: "#484A52", glassA: "#2E3036", glassB: "#18191D" },
};

const propArtSvg = (propKey, mode, cx, cy, size = 280, uid = "p1", showRedStamp = false) => {
  const pal = PALETTES[mode] || PALETTES.gray;
  const gM = `${uid}_m`;
  const gS = `${uid}_s`;
  const gG = `${uid}_g`;
  const k = String(propKey || "").toLowerCase().trim();
  const sc = size / 280;
  const tx = cx - size / 2;
  const ty = cy - size / 2;

  let body = "";

  if (k === "clipboard" || k === "checklist") {
    body = `
      <rect x="74" y="50" width="152" height="196" rx="18" fill="url(#${gS})" opacity="0.5"/>
      <rect x="64" y="42" width="152" height="196" rx="18" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <rect x="82" y="68" width="116" height="152" rx="10" fill="#FFFFFF" opacity="0.93"/>
      <rect x="106" y="26" width="68" height="32" rx="10" fill="${pal.side}" stroke="${pal.stroke}" stroke-width="2.5"/>
      <circle cx="140" cy="40" r="6" fill="${pal.accent}"/>
      <rect x="96" y="96" width="20" height="20" rx="5" fill="${pal.mainB}"/><path d="M100 106 l4 4 l8 -9" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <rect x="128" y="100" width="56" height="10" rx="5" fill="${pal.mainC}" opacity="0.48"/>
      <rect x="96" y="134" width="20" height="20" rx="5" fill="${pal.mainB}"/><path d="M100 144 l4 4 l8 -9" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
      <rect x="128" y="138" width="56" height="10" rx="5" fill="${pal.mainC}" opacity="0.48"/>
      <rect x="96" y="172" width="20" height="20" rx="5" fill="none" stroke="${pal.mainB}" stroke-width="3"/>
      <rect x="128" y="176" width="42" height="10" rx="5" fill="${pal.mainC}" opacity="0.48"/>`;
  } else if (k === "battery") {
    body = `
      <rect x="88" y="52" width="124" height="196" rx="22" fill="url(#${gS})" opacity="0.45"/>
      <rect x="114" y="24" width="52" height="22" rx="6" fill="${pal.side}" stroke="${pal.stroke}" stroke-width="2.5"/>
      <rect x="78" y="44" width="124" height="196" rx="22" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <rect x="94" y="64" width="92" height="158" rx="12" fill="rgba(255,255,255,0.2)"/>
      <rect x="102" y="168" width="76" height="44" rx="8" fill="${pal.accent}"/>
      <rect x="102" y="118" width="76" height="40" rx="8" fill="${pal.accent}" opacity="0.72"/>
      <path d="M148 74 L120 132 H142 L132 184 L164 122 H142 Z" fill="#FFFFFF" opacity="0.95"/>`;
  } else if (k === "speech_bubble") {
    body = `
      <path d="M56 76 C56 56 72 44 96 44 H204 C228 44 244 56 244 76 V164 C244 184 228 198 204 198 H132 L86 242 V198 H96 C72 198 56 184 56 164 Z" fill="url(#${gS})" opacity="0.42"/>
      <path d="M46 66 C46 46 62 34 86 34 H194 C218 34 234 46 234 66 V154 C234 174 218 188 194 188 H122 L76 232 V188 H86 C62 188 46 174 46 154 Z" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <circle cx="102" cy="112" r="13" fill="#FFFFFF" opacity="0.92"/><circle cx="140" cy="112" r="13" fill="#FFFFFF" opacity="0.92"/><circle cx="178" cy="112" r="13" fill="#FFFFFF" opacity="0.92"/>`;
  } else if (k === "video_camera") {
    body = `
      <polygon points="186,112 242,78 242,196 186,162" fill="${pal.side}" stroke="${pal.stroke}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="42" y="80" width="144" height="114" rx="22" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <circle cx="96" cy="137" r="32" fill="url(#${gG})" stroke="${pal.stroke}" stroke-width="3"/>
      <circle cx="96" cy="137" r="16" fill="${pal.mainC}"/>
      <circle cx="88" cy="128" r="6" fill="#FFFFFF" opacity="0.82"/>
      <circle cx="154" cy="106" r="8" fill="${pal.accent}"/>`;
  } else if (k === "microphone" || k === "mic_wave") {
    body = `
      <rect x="102" y="34" width="76" height="122" rx="38" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <line x1="114" y1="64" x2="166" y2="64" stroke="${pal.stroke}" stroke-width="3" opacity="0.45" stroke-linecap="round"/>
      <line x1="114" y1="86" x2="166" y2="86" stroke="${pal.stroke}" stroke-width="3" opacity="0.45" stroke-linecap="round"/>
      <line x1="114" y1="108" x2="166" y2="108" stroke="${pal.stroke}" stroke-width="3" opacity="0.45" stroke-linecap="round"/>
      <path d="M76 122 C76 164 104 190 140 190 C176 190 204 164 204 122" fill="none" stroke="${pal.stroke}" stroke-width="8" stroke-linecap="round"/>
      <line x1="140" y1="190" x2="140" y2="232" stroke="${pal.stroke}" stroke-width="9" stroke-linecap="round"/>
      <line x1="98" y1="232" x2="182" y2="232" stroke="${pal.stroke}" stroke-width="10" stroke-linecap="round"/>
      ${
        k === "mic_wave"
          ? `<path d="M52 72 Q36 96 52 120" fill="none" stroke="#C8202A" stroke-width="6" stroke-linecap="round"/>
             <path d="M228 72 Q244 96 228 120" fill="none" stroke="#C8202A" stroke-width="6" stroke-linecap="round"/>
             <circle cx="140" cy="140" r="8" fill="#C8202A"/>`
          : ""
      }`;
  } else if (k === "notepad" || k === "notebook_red" || k === "sticky_note") {
    const rx = k === "sticky_note" ? 6 : 16;
    body = `
      <rect x="68" y="54" width="160" height="188" rx="${rx}" fill="url(#${gS})" opacity="0.4"/>
      <rect x="60" y="46" width="160" height="188" rx="${rx}" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <rect x="82" y="88" width="116" height="12" rx="6" fill="#FFFFFF" opacity="0.88"/>
      <rect x="82" y="118" width="94" height="12" rx="6" fill="#FFFFFF" opacity="0.78"/>
      <rect x="82" y="148" width="108" height="12" rx="6" fill="#FFFFFF" opacity="0.78"/>
      <rect x="82" y="178" width="70" height="12" rx="6" fill="${k === "notebook_red" ? "#C8202A" : pal.accent}"/>`;
  } else if (k === "magnifier") {
    body = `
      <line x1="172" y1="172" x2="232" y2="232" stroke="${pal.side}" stroke-width="26" stroke-linecap="round"/>
      <line x1="170" y1="170" x2="228" y2="228" stroke="${pal.mainC}" stroke-width="18" stroke-linecap="round"/>
      <circle cx="122" cy="122" r="76" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="4"/>
      <circle cx="122" cy="122" r="54" fill="url(#${gG})" stroke="${pal.stroke}" stroke-width="3"/>
      <path d="M90 98 A 38 38 0 0 1 136 82" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity="0.78"/>`;
  } else if (k.includes("padlock") || k === "bank_padlock") {
    body = `
      <path d="M92 122 V84 C92 52 114 34 140 34 C166 34 188 52 188 84 V122" fill="none" stroke="${pal.stroke}" stroke-width="22" stroke-linecap="round"/>
      <path d="M92 122 V84 C92 52 114 34 140 34 C166 34 188 52 188 84 V122" fill="none" stroke="${pal.mainA}" stroke-width="10" stroke-linecap="round"/>
      <rect x="72" y="122" width="152" height="124" rx="22" fill="url(#${gS})" opacity="0.42"/>
      <rect x="64" y="114" width="152" height="124" rx="22" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <circle cx="140" cy="164" r="16" fill="${pal.stroke}"/>
      <rect x="133" y="172" width="14" height="32" rx="6" fill="${pal.stroke}"/>
      ${k === "padlock_tag" ? `<rect x="172" y="186" width="66" height="34" rx="8" fill="#222222"/><text x="205" y="209" text-anchor="middle" fill="#FFFFFF" font-size="16" font-weight="800" font-family="Helvetica Neue">API</text>` : ""}
      ${k === "padlock_code" ? `<text x="140" y="106" text-anchor="middle" fill="${pal.stroke}" font-size="22" font-weight="800" font-family="Menlo">&lt;/&gt;</text>` : ""}
      ${showRedStamp ? `<circle cx="198" cy="126" r="26" fill="#C8202A"/><path d="M187 115 L209 137 M209 115 L187 137" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>` : ""}`;
  } else if (k === "push_button") {
    body = `
      <ellipse cx="140" cy="186" rx="94" ry="38" fill="${pal.side}" stroke="${pal.stroke}" stroke-width="3"/>
      <ellipse cx="140" cy="174" rx="94" ry="38" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <ellipse cx="140" cy="156" rx="64" ry="26" fill="${pal.mainC}"/>
      <rect x="76" y="114" width="128" height="42" fill="${pal.mainC}"/>
      <ellipse cx="140" cy="114" rx="64" ry="26" fill="url(#${gG})" stroke="${pal.stroke}" stroke-width="3"/>
      <text x="140" y="121" text-anchor="middle" fill="${pal.stroke}" font-size="20" font-weight="900" font-family="Helvetica Neue">PUBLISH</text>`;
  } else if (k === "cursor_arrow" || k === "cursor_clock") {
    body = `
      <polygon points="86,50 86,222 130,180 162,240 188,226 156,166 214,166" fill="${pal.side}" opacity="0.4"/>
      <polygon points="78,42 78,214 122,172 154,232 180,218 148,158 206,158" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="4" stroke-linejoin="round"/>
      ${
        k === "cursor_clock"
          ? `<circle cx="204" cy="84" r="34" fill="#FFFFFF" stroke="#C8202A" stroke-width="6"/>
             <line x1="204" y1="84" x2="204" y2="64" stroke="#141416" stroke-width="5" stroke-linecap="round"/>
             <line x1="204" y1="84" x2="220" y2="90" stroke="#C8202A" stroke-width="5" stroke-linecap="round"/>`
          : ""
      }`;
  } else if (k === "glass_dome_send") {
    body = `
      <ellipse cx="140" cy="212" rx="92" ry="22" fill="${pal.side}" stroke="${pal.stroke}" stroke-width="3"/>
      <path d="M56 206 A 84 120 0 0 1 224 206 Z" fill="url(#${gG})" stroke="${pal.stroke}" stroke-width="3" opacity="0.84"/>
      <polygon points="104,132 184,112 138,176 130,148" fill="${pal.stroke}"/>`;
  } else if (k === "swap_arrows") {
    body = `
      <path d="M54 114 H198 L166 82" fill="none" stroke="${pal.stroke}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M226 168 H82 L114 200" fill="none" stroke="${pal.mainC}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="140" cy="141" r="22" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="4"/>`;
  } else if (k === "marker_ring") {
    body = `
      <circle cx="140" cy="140" r="88" fill="none" stroke="${pal.stroke}" stroke-width="14" stroke-dasharray="18 14"/>
      <circle cx="140" cy="140" r="52" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="4"/>
      <circle cx="140" cy="140" r="18" fill="${pal.stroke}"/>`;
  } else if (k === "folders") {
    body = [0, 1, 2]
      .map(
        (i) =>
          `<path d="M${32 + i * 14} ${66 + i * 14} H${98 + i * 14} L${114 + i * 14} ${86 + i * 14} H${212 + i * 14} V${196 + i * 14} H${32 + i * 14} Z" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3" stroke-linejoin="round"/>`
      )
      .join("");
  } else if (k === "toy_blocks") {
    body = [
      { x: 56, y: 136, l: "A" },
      { x: 142, y: 136, l: "B" },
      { x: 99, y: 54, l: "C" },
    ]
      .map(
        (b) =>
          `<rect x="${b.x + 6}" y="${b.y + 6}" width="78" height="78" rx="14" fill="${pal.side}" opacity="0.45"/>
           <rect x="${b.x}" y="${b.y}" width="78" height="78" rx="14" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
           <text x="${b.x + 39}" y="${b.y + 52}" text-anchor="middle" fill="${pal.stroke}" font-size="36" font-weight="900" font-family="Helvetica Neue">${b.l}</text>`
      )
      .join("");
  } else if (k === "cloud_orb") {
    body = `
      <path d="M74 196 H204 C228 196 244 180 244 158 C244 138 228 122 208 120 C202 86 174 64 140 64 C104 64 76 90 74 124 C52 128 38 144 38 164 C38 182 54 196 74 196 Z" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <circle cx="140" cy="138" r="24" fill="url(#${gG})" stroke="${pal.stroke}" stroke-width="3"/>`;
  } else if (k === "rocket") {
    body = `<g transform="rotate(32 140 140)">
      <path d="M140 30 C168 62 178 106 172 172 H108 C102 106 112 62 140 30 Z" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <polygon points="108,140 72,188 108,176" fill="${pal.side}" stroke="${pal.stroke}" stroke-width="3"/>
      <polygon points="172,140 208,188 172,176" fill="${pal.side}" stroke="${pal.stroke}" stroke-width="3"/>
      <circle cx="140" cy="108" r="18" fill="url(#${gG})" stroke="${pal.stroke}" stroke-width="3"/>
      <path d="M122 182 L140 232 L158 182 Z" fill="${pal.stroke}" opacity="0.72"/>
    </g>`;
  } else if (k === "hourglass" || k === "hourglass_drop") {
    body = `
      <rect x="76" y="34" width="128" height="18" rx="7" fill="${pal.stroke}"/>
      <rect x="76" y="228" width="128" height="18" rx="7" fill="${pal.stroke}"/>
      <path d="M92 52 H188 C188 106 154 128 140 140 C126 128 92 106 92 52 Z" fill="url(#${gG})" stroke="${pal.stroke}" stroke-width="3"/>
      <path d="M92 228 H188 C188 174 154 152 140 140 C126 152 92 174 92 228 Z" fill="url(#${gG})" stroke="${pal.stroke}" stroke-width="3"/>
      <path d="M108 224 H172 L140 182 Z" fill="${k === "hourglass_drop" ? "#C8202A" : pal.mainC}"/>
      ${k === "hourglass_drop" ? `<circle cx="140" cy="158" r="6" fill="#C8202A"/>` : ""}`;
  } else if (k === "cracked_plug") {
    body = `
      <rect x="86" y="96" width="108" height="72" rx="18" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <rect x="108" y="48" width="16" height="48" rx="5" fill="${pal.stroke}"/>
      <rect x="156" y="48" width="16" height="48" rx="5" fill="${pal.stroke}"/>
      <path d="M140 168 V228" stroke="${pal.stroke}" stroke-width="12" stroke-linecap="round"/>
      <path d="M114 114 L144 134 L128 152 L160 164" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>`;
  } else if (k === "fishing_hook") {
    body = `<path d="M140 34 V178 C140 212 114 234 86 228 C60 222 48 194 64 166 L82 180" fill="none" stroke="${pal.stroke}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="140" cy="36" r="10" fill="${pal.mainA}" stroke="${pal.stroke}" stroke-width="4"/>`;
  } else if (k === "untangle_cord") {
    body = `<path d="M40 140 C80 60 120 220 160 140 C190 80 220 140 246 140" fill="none" stroke="${pal.stroke}" stroke-width="10" stroke-linecap="round"/><circle cx="40" cy="140" r="10" fill="${pal.stroke}"/><circle cx="246" cy="140" r="10" fill="${pal.stroke}"/>`;
  } else if (k === "blur_eye") {
    body = `<path d="M36 140 C72 78 208 78 244 140 C208 202 72 202 36 140 Z" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="4"/><circle cx="140" cy="140" r="36" fill="${pal.stroke}"/><circle cx="140" cy="140" r="14" fill="#FFFFFF"/>`;
  } else if (k === "phone_2fa") {
    body = `
      <rect x="82" y="34" width="116" height="212" rx="22" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <rect x="94" y="54" width="92" height="162" rx="10" fill="#FFFFFF"/>
      <rect x="106" y="102" width="68" height="36" rx="8" fill="#C8202A"/>
      <text x="140" y="127" text-anchor="middle" fill="#FFFFFF" font-size="18" font-weight="900" font-family="Menlo">2FA</text>
      <rect x="114" y="154" width="52" height="10" rx="5" fill="#B5B2B8"/>`;
  } else if (k === "laptop_dot") {
    body = `
      <rect x="52" y="64" width="176" height="118" rx="12" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <rect x="64" y="76" width="152" height="94" rx="6" fill="#FFFFFF"/>
      <polygon points="30,186 250,186 232,208 48,208" fill="${pal.side}" stroke="${pal.stroke}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="140" cy="123" r="18" fill="#C8202A"/>`;
  } else if (k === "browser_bug" || k === "browser_flag" || k === "browser_tabs" || k === "browser_tab") {
    body = `
      <rect x="40" y="58" width="200" height="162" rx="14" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <rect x="40" y="58" width="200" height="34" rx="14" fill="${pal.side}"/>
      <circle cx="62" cy="75" r="5" fill="#C8202A"/><circle cx="78" cy="75" r="5" fill="#FFFFFF" opacity="0.65"/><circle cx="94" cy="75" r="5" fill="#FFFFFF" opacity="0.65"/>
      <rect x="54" y="106" width="172" height="98" rx="8" fill="#FFFFFF"/>
      ${k === "browser_bug" ? `<circle cx="140" cy="155" r="24" fill="#C8202A"/><text x="140" y="164" text-anchor="middle" fill="#FFFFFF" font-size="26" font-weight="900">!</text>` : ""}
      ${k === "browser_flag" && showRedStamp ? `<line x1="124" y1="126" x2="124" y2="186" stroke="#141416" stroke-width="6" stroke-linecap="round"/><polygon points="126,128 178,144 126,160" fill="#C8202A"/>` : ""}
      ${k === "browser_tabs" || k === "browser_tab" ? `<rect x="68" y="122" width="144" height="14" rx="5" fill="#D4D2D6"/><rect x="68" y="146" width="110" height="14" rx="5" fill="#D4D2D6"/><rect x="68" y="170" width="84" height="14" rx="5" fill="#D4D2D6"/>` : ""}`;
  } else if (k === "dashboard_alert" || k === "spreadsheet_red" || k === "clean_table") {
    const hasRed = k === "dashboard_alert" || k === "spreadsheet_red";
    body = `
      <rect x="44" y="54" width="192" height="172" rx="14" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <rect x="58" y="70" width="164" height="140" rx="8" fill="#FFFFFF"/>
      ${[96, 128, 160, 190]
        .map(
          (y, i) =>
            `<line x1="68" y1="${y}" x2="212" y2="${y}" stroke="#DCDADF" stroke-width="2"/>
             <rect x="74" y="${y - 18}" width="${i === 1 ? 74 : 52}" height="10" rx="4" fill="${hasRed && i === 0 ? "#C8202A" : "#8E8B92"}"/>
             <rect x="166" y="${y - 18}" width="38" height="10" rx="4" fill="${hasRed && i === 2 ? "#C8202A" : "#C5C2C8"}"/>`
        )
        .join("")}`;
  } else if (k === "coupon_price") {
    body = `
      <rect x="38" y="84" width="204" height="112" rx="14" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/>
      <line x1="176" y1="88" x2="176" y2="192" stroke="${pal.stroke}" stroke-width="3" stroke-dasharray="8 8"/>
      <text x="106" y="152" text-anchor="middle" fill="#C8202A" font-size="42" font-weight="900" font-family="Helvetica Neue">$$</text>
      <circle cx="208" cy="140" r="14" fill="#C8202A"/>`;
  } else if (k === "robot_cross" || k === "shield_cross") {
    body = `${
      k === "robot_cross"
        ? `<rect x="66" y="72" width="148" height="132" rx="26" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="4"/>
           <line x1="140" y1="36" x2="140" y2="72" stroke="${pal.stroke}" stroke-width="6"/><circle cx="140" cy="34" r="10" fill="${pal.stroke}"/>
           <circle cx="108" cy="128" r="14" fill="${pal.stroke}"/><circle cx="172" cy="128" r="14" fill="${pal.stroke}"/><rect x="104" y="164" width="72" height="12" rx="6" fill="${pal.stroke}"/>`
        : `<path d="M140 34 L224 68 V142 C224 192 184 228 140 246 C96 228 56 192 56 142 V68 Z" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="4"/>`
    }
    ${showRedStamp ? `<line x1="82" y1="82" x2="198" y2="198" stroke="#C8202A" stroke-width="16" stroke-linecap="round"/><line x1="198" y1="82" x2="82" y2="198" stroke="#C8202A" stroke-width="16" stroke-linecap="round"/>` : ""}`;
  } else if (k === "line_graph_dip" || k === "flatline") {
    body = `
      <rect x="44" y="64" width="192" height="152" rx="14" fill="#FFFFFF" stroke="${pal.stroke}" stroke-width="3"/>
      ${k === "line_graph_dip" ? `<path d="M62 112 L110 108 L152 178 L216 168" fill="none" stroke="#C8202A" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` : `<line x1="62" y1="148" x2="218" y2="148" stroke="${pal.stroke}" stroke-width="8" stroke-linecap="round"/>`}`;
  } else if (k === "thumbnail_tile") {
    body = `<rect x="44" y="72" width="192" height="136" rx="14" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/><polygon points="122,114 172,140 122,166" fill="#C8202A"/>`;
  } else if (k === "stopwatch" || k === "stopwatch_red") {
    body = `
      <rect x="122" y="34" width="36" height="16" rx="5" fill="${pal.stroke}"/>
      <circle cx="140" cy="148" r="82" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="4"/>
      <circle cx="140" cy="148" r="64" fill="#FFFFFF"/>
      <line x1="140" y1="148" x2="140" y2="104" stroke="${pal.stroke}" stroke-width="7" stroke-linecap="round"/>
      <line x1="140" y1="148" x2="174" y2="162" stroke="${k === "stopwatch_red" ? "#C8202A" : pal.stroke}" stroke-width="6" stroke-linecap="round"/>`;
  } else if (k === "shrinking_bars") {
    body = [0, 1, 2, 3]
      .map((i) => {
        const h = 148 - i * 32;
        return `<rect x="${56 + i * 44}" y="${214 - h}" width="30" height="${h}" rx="6" fill="${i === 3 ? pal.stroke : `url(#${gM})`}" stroke="${pal.stroke}" stroke-width="2.5"/>`;
      })
      .join("");
  } else if (k === "burning_fuse") {
    body = `<circle cx="122" cy="166" r="56" fill="${pal.stroke}"/><path d="M150 118 Q186 72 214 68" fill="none" stroke="${pal.mainC}" stroke-width="10" stroke-linecap="round"/><circle cx="218" cy="66" r="14" fill="#FFFFFF" stroke="${pal.stroke}" stroke-width="3"/>`;
  } else if (k === "terminal_strike") {
    body = `<rect x="44" y="58" width="192" height="162" rx="16" fill="#1B1C20" stroke="${pal.stroke}" stroke-width="3"/><text x="72" y="138" fill="#FFFFFF" font-size="34" font-weight="800" font-family="Menlo">&gt;_</text><line x1="62" y1="184" x2="218" y2="92" stroke="#C8202A" stroke-width="10" stroke-linecap="round"/>`;
  } else if (k === "new_logo_crosshair") {
    body = `<rect x="44" y="58" width="192" height="162" rx="16" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/><circle cx="140" cy="139" r="46" fill="none" stroke="#C8202A" stroke-width="5"/><line x1="140" y1="78" x2="140" y2="200" stroke="#C8202A" stroke-width="4"/><line x1="78" y1="139" x2="202" y2="139" stroke="#C8202A" stroke-width="4"/>`;
  } else if (k === "profile_card" || k === "power_toggle" || k === "broken_tiles" || k === "dual_dashboard" || k === "doc_vs_table") {
    let inner = "";
    if (k === "profile_card") {
      inner = `<circle cx="84" cy="108" r="28" fill="#2C2C30" stroke="#FF0708" stroke-width="3"/><circle cx="84" cy="100" r="10" fill="#FFFFFF"/><path d="M64 128 C68 114 100 114 104 128" fill="#FFFFFF"/><rect x="128" y="88" width="102" height="14" rx="7" fill="#FFFFFF"/><rect x="128" y="114" width="76" height="10" rx="5" fill="#8E8E93"/><rect x="56" y="168" width="168" height="36" rx="10" fill="#FF0708"/><text x="140" y="192" text-anchor="middle" fill="#FFFFFF" font-size="16" font-weight="800" font-family="Helvetica Neue">CREATOR STUDIO</text>`;
    } else if (k === "power_toggle") {
      inner = `<rect x="64" y="102" width="152" height="76" rx="38" fill="#FF0708"/><circle cx="178" cy="140" r="28" fill="#FFFFFF"/><text x="108" y="148" text-anchor="middle" fill="#FFFFFF" font-size="22" font-weight="900" font-family="Helvetica Neue">ON</text>`;
    } else if (k === "broken_tiles") {
      inner = `<rect x="46" y="68" width="84" height="62" rx="10" fill="#2C2C30" stroke="#FF0708" stroke-width="2.5"/><rect x="150" y="68" width="84" height="62" rx="10" fill="#2C2C30" stroke="#48484A" stroke-width="2"/><rect x="46" y="148" width="84" height="62" rx="10" fill="#2C2C30" stroke="#48484A" stroke-width="2"/><rect x="150" y="148" width="84" height="62" rx="10" fill="#2C2C30" stroke="#FF0708" stroke-width="2.5"/><path d="M76 86 L100 112 M100 86 L76 112 M180 166 L204 192 M204 166 L180 192" stroke="#FF0708" stroke-width="5" stroke-linecap="round"/>`;
    } else if (k === "dual_dashboard") {
      inner = `<rect x="42" y="68" width="90" height="144" rx="12" fill="#26262A"/><rect x="148" y="68" width="90" height="144" rx="12" fill="#26262A" stroke="#FF0708" stroke-width="2.5"/><rect x="56" y="92" width="62" height="12" rx="6" fill="#FFFFFF" opacity="0.7"/><rect x="56" y="118" width="46" height="12" rx="6" fill="#8E8E93"/><rect x="162" y="92" width="62" height="12" rx="6" fill="#FF0708"/><rect x="162" y="118" width="56" height="12" rx="6" fill="#FFFFFF"/><rect x="162" y="144" width="42" height="12" rx="6" fill="#FFFFFF" opacity="0.6"/>`;
    } else {
      inner = `<rect x="42" y="70" width="88" height="138" rx="10" fill="#26262A"/><rect x="56" y="92" width="60" height="8" rx="4" fill="#8E8E93"/><rect x="56" y="112" width="52" height="8" rx="4" fill="#8E8E93"/><rect x="56" y="132" width="60" height="8" rx="4" fill="#8E8E93"/><rect x="150" y="70" width="88" height="138" rx="10" fill="#26262A" stroke="#FF0708" stroke-width="2.5"/><rect x="162" y="94" width="26" height="14" rx="3" fill="#FF0708"/><rect x="196" y="94" width="30" height="14" rx="3" fill="#FFFFFF"/><rect x="162" y="124" width="26" height="14" rx="3" fill="#FF0708"/><rect x="196" y="124" width="30" height="14" rx="3" fill="#FFFFFF"/><rect x="162" y="154" width="26" height="14" rx="3" fill="#FF0708"/><rect x="196" y="154" width="30" height="14" rx="3" fill="#FFFFFF"/>`;
    }
    body = `<rect x="24" y="42" width="232" height="196" rx="22" fill="#1C1C1E" stroke="rgba(255,255,255,0.22)" stroke-width="2.5"/>${inner}`;
  } else {
    body = `<rect x="64" y="56" width="152" height="168" rx="24" fill="url(#${gM})" stroke="${pal.stroke}" stroke-width="3"/><line x1="90" y1="102" x2="190" y2="102" stroke="${pal.stroke}" stroke-width="6" opacity="0.55" stroke-linecap="round"/><line x1="90" y1="136" x2="174" y2="136" stroke="${pal.stroke}" stroke-width="6" opacity="0.55" stroke-linecap="round"/><line x1="90" y1="170" x2="156" y2="170" stroke="${pal.stroke}" stroke-width="6" opacity="0.55" stroke-linecap="round"/>`;
  }

  return `
  <defs>
    <linearGradient id="${gM}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.mainA}"/><stop offset="55%" stop-color="${pal.mainB}"/><stop offset="100%" stop-color="${pal.mainC}"/>
    </linearGradient>
    <linearGradient id="${gS}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.side}"/><stop offset="100%" stop-color="${pal.stroke}"/>
    </linearGradient>
    <linearGradient id="${gG}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${pal.glassA}"/><stop offset="100%" stop-color="${pal.glassB}"/>
    </linearGradient>
  </defs>
  <g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) scale(${sc.toFixed(4)})">${body}</g>`;
};

// Flat 2D icon glyph helper
const flatGlyphPath = (name, color, x, y, size = 36) => {
  const n = String(name || "").toLowerCase();
  const sc = size / 24;
  let inner = `<circle cx="12" cy="12" r="7" fill="none" stroke="${color}" stroke-width="2.4"/>`;
  if (n.includes("graph") || n.includes("chart") || n.includes("trend")) {
    inner = `<path d="M4 18 L9 12 L13 15 L20 7 M16 7 H20 V11" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (n.includes("thumb") || n.includes("video") || n.includes("film")) {
    inner = `<rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="${color}" stroke-width="2.4"/><polygon points="10,9 16,12 10,15" fill="${color}"/>`;
  } else if (n.includes("slider") || n.includes("tune") || n.includes("gear")) {
    inner = `<line x1="4" y1="7" x2="20" y2="7" stroke="${color}" stroke-width="2.4"/><circle cx="9" cy="7" r="2.2" fill="${color}"/><line x1="4" y1="12" x2="20" y2="12" stroke="${color}" stroke-width="2.4"/><circle cx="15" cy="12" r="2.2" fill="${color}"/><line x1="4" y1="17" x2="20" y2="17" stroke="${color}" stroke-width="2.4"/><circle cx="11" cy="17" r="2.2" fill="${color}"/>`;
  } else if (n.includes("export") || n.includes("arrow") || n.includes("send")) {
    inner = `<path d="M5 12 H19 M13 6 L19 12 L13 18" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (n.includes("lock") || n.includes("shield") || n.includes("bank")) {
    inner = `<rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="${color}" stroke-width="2.4"/><path d="M8 11 V8 A4 4 0 0 1 16 8 V11" fill="none" stroke="${color}" stroke-width="2.4"/>`;
  } else if (n.includes("palette") || n.includes("spark") || n.includes("star")) {
    inner = `<path d="M12 3 L14.5 9.5 L21 12 L14.5 14.5 L12 21 L9.5 14.5 L3 12 L9.5 9.5 Z" fill="${color}"/>`;
  } else if (n.includes("check") || n.includes("tick")) {
    inner = `<path d="M5 13 L10 18 L19 7" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return `<g transform="translate(${(x - size / 2).toFixed(1)}, ${(y - size / 2).toFixed(1)}) scale(${sc.toFixed(4)})">${inner}</g>`;
};

// ═════════════════════════════════════════════════════════════════════════════
// BUILD 3 VECTOR SVG LAYERS (BG, HERO, TEXT) FOR ANY OF THE 172 CLIPS
// ═════════════════════════════════════════════════════════════════════════════
const wrapSvg = (inner) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">${inner}</svg>`;

const buildLayers = (spec) => {
  const { style, variant, headline, accentWord, chips = [], stat, wordmark, icons = [], propKey } = spec;
  let bg = "";
  let hero = "";
  let text = "";

  // ── 1. REEL KINETIC CREAM BLACK ──
  if (style === "Reel_Kinetic_Cream_Black") {
    const isDark = variant === "M2" || variant === "M4" || variant === "M7";
    if (variant === "M6") {
      bg = `<defs><radialGradient id="pk" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="#FDF6EF"/><stop offset="76%" stop-color="#FDF6EF"/><stop offset="100%" stop-color="#F7B4AA"/></radialGradient></defs>
        <rect width="1920" height="1080" fill="url(#pk)"/>
        <circle cx="960" cy="540" r="370" fill="none" stroke="#E73C3A" stroke-width="4" opacity="0.28"/>`;
      hero = `<rect x="700" y="290" width="520" height="84" rx="42" fill="#F7B4AA" opacity="0.92"/>
        <text x="960" y="346" text-anchor="middle" fill="#111111" font-family="Helvetica Neue" font-size="38" font-weight="900">${esc(wordmark || "Workflow")}</text>`;
      text = renderHeadlineSvg({
        text: headline,
        accentWord,
        x: 960,
        y: 590,
        fontSize: 112,
        fontFamily: "DIN Condensed, Arial Narrow, Helvetica Neue",
        fontWeight: "900",
        fill: "#111111",
        accentFill: "#E73C3A",
        uppercase: true,
        maxChars: 20,
      });
    } else {
      bg = isDark
        ? `<defs><pattern id="dg" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="16" cy="16" r="1.6" fill="rgba(255,255,255,0.16)"/></pattern></defs>
           <rect width="1920" height="1080" fill="#030303"/><rect width="1920" height="1080" fill="url(#dg)"/>`
        : `<defs><radialGradient id="cr" cx="50%" cy="45%" r="70%"><stop offset="0%" stop-color="#FFFBF6"/><stop offset="72%" stop-color="#FDF6EF"/><stop offset="100%" stop-color="#F2E6D8"/></radialGradient></defs>
           <rect width="1920" height="1080" fill="url(#cr)"/>`;

      if (variant === "M2") {
        hero = `<defs><radialGradient id="hg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="65%" stop-color="#F0F0F0"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>
          <g transform="translate(800, 175) scale(1.15)">
            <circle cx="140" cy="78" r="56" fill="url(#hg)" opacity="0.34"/><circle cx="140" cy="78" r="38" fill="#FFFFFF"/>
            <path d="M48 258 C54 176 92 142 140 142 C188 142 226 176 232 258 Z" fill="#1E1E22" stroke="#3A3A40" stroke-width="3"/>
            <polygon points="116,144 140,196 164,144" fill="#FFFFFF"/><polygon points="134,152 146,152 150,212 140,226 130,212" fill="#FF0708"/>
          </g>`;
        text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 690, fontSize: 112, fontFamily: "DIN Condensed, Arial Narrow, Helvetica Neue", fontWeight: "900", fill: "#FFFFFF", accentFill: "#FF0708", uppercase: true, maxChars: 20 });
      } else if (variant === "M3") {
        hero = `<path d="M520 520 Q960 220 1400 520" fill="none" stroke="#D7D5CF" stroke-width="18" stroke-linecap="round"/>
          <circle cx="960" cy="365" r="112" fill="#FFFFFF" stroke="#E73C3A" stroke-width="6"/>
          <text x="960" y="405" text-anchor="middle" font-size="112" font-family="Apple Color Emoji, Helvetica Neue">${esc(propKey || "⏳")}</text>`;
        text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 665, fontSize: 108, fontFamily: "DIN Condensed, Arial Narrow, Helvetica Neue", fontWeight: "900", fill: "#111111", accentFill: "#E73C3A", uppercase: true, maxChars: 20, rotate: -2 });
      } else if (variant === "M4") {
        hero = `<defs><radialGradient id="cb" cx="50%" cy="48%" r="55%"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.82"/><stop offset="48%" stop-color="#FFFFFF" stop-opacity="0.3"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient></defs>
          <g transform="translate(768, 190) scale(1.2)">
            <ellipse cx="160" cy="128" rx="138" ry="86" fill="url(#cb)"/>
            <polygon points="58,52 262,52 246,126 74,126" fill="#232327" stroke="#52525A" stroke-width="3"/>
            <path d="M126 52 V34 H194 V52" fill="none" stroke="#6E6E78" stroke-width="8"/>
            <rect x="86" y="102" width="44" height="30" rx="4" fill="#D4F0C8"/><rect x="134" y="102" width="44" height="30" rx="4" fill="#D4F0C8"/><rect x="182" y="102" width="44" height="30" rx="4" fill="#D4F0C8"/>
            <rect x="52" y="126" width="216" height="96" rx="14" fill="#18181B" stroke="#52525A" stroke-width="3"/>
          </g>`;
        text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 685, fontSize: 112, fontFamily: "DIN Condensed, Arial Narrow, Helvetica Neue", fontWeight: "900", fill: "#FFFFFF", accentFill: "#FF0708", uppercase: true, maxChars: 20 });
      } else if (variant === "M5") {
        const list = (icons.length ? icons : ["check", "sliders", "export"]).slice(0, 4);
        const rows = list
          .map((ic, i) => {
            const ry = 360 + i * 86;
            const lbl = String(ic).replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
            return `<rect x="370" y="${ry}" width="376" height="66" rx="14" fill="#FFFFFF" opacity="0.94"/>
              <rect x="386" y="${ry + 11}" width="44" height="44" rx="10" fill="#E73C3A"/>
              ${flatGlyphPath(ic, "#FFFFFF", 408, ry + 33, 24)}
              <text x="448" y="${ry + 42}" fill="#111111" font-family="Helvetica Neue" font-size="25" font-weight="800">${esc(lbl)}</text>`;
          })
          .join("");
        hero = `<g transform="rotate(-1.8 558 530)">
          <rect x="336" y="305" width="444" height="${100 + list.length * 86}" rx="24" fill="#8E8E8E"/>
          <circle cx="558" cy="305" r="20" fill="#E73C3A" stroke="#9B1A18" stroke-width="4"/>
          ${rows}
        </g>`;
        text = renderHeadlineSvg({ text: headline, accentWord, x: 1230, y: 540, fontSize: 102, fontFamily: "DIN Condensed, Arial Narrow, Helvetica Neue", fontWeight: "900", fill: "#111111", accentFill: "#E73C3A", uppercase: true, maxChars: 14 });
      } else if (variant === "M7") {
        hero = propArtSvg(propKey || "profile_card", "dark", 960, 385, 340, `r7_${spec.id}`);
        text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 710, fontSize: 108, fontFamily: "DIN Condensed, Arial Narrow, Helvetica Neue", fontWeight: "900", fill: "#FFFFFF", accentFill: "#FF0708", uppercase: true, maxChars: 20 });
      } else {
        // M8 Taped keyboard
        const keys = [0, 1, 2]
          .map((r) =>
            Array.from({ length: 10 })
              .map(
                (_, c) =>
                  `<rect x="${56 + c * 37 + (r === 1 ? 8 : 0)}" y="${60 + r * 34}" width="30" height="26" rx="5" fill="${
                    r === 1 && c === 4 ? "#E73C3A" : "#34343A"
                  }" stroke="#505058" stroke-width="1.5"/>`
              )
              .join("")
          )
          .join("");
        hero = `<g transform="translate(672, 230) scale(1.2) rotate(-5 240 115)">
          <rect x="34" y="42" width="412" height="148" rx="18" fill="#1E1E20" stroke="#111111" stroke-width="3"/>
          ${keys}
          <rect x="132" y="158" width="216" height="20" rx="5" fill="#34343A"/>
          <rect x="16" y="74" width="128" height="32" rx="3" fill="#C9A66B" opacity="0.93" transform="rotate(-14 80 90)"/>
          <rect x="318" y="114" width="144" height="32" rx="3" fill="#C9A66B" opacity="0.93" transform="rotate(11 390 130)"/>
        </g>`;
        text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 695, fontSize: 108, fontFamily: "DIN Condensed, Arial Narrow, Helvetica Neue", fontWeight: "900", fill: "#111111", accentFill: "#E73C3A", uppercase: true, maxChars: 20 });
      }
    }
  }

  // ── 2. EDITORIAL KINETIC GRID ──
  else if (style === "Editorial_Kinetic_Grid") {
    bg = `<defs>
      <pattern id="eg" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M 36 0 L 0 0 0 36" fill="none" stroke="#CCCCCC" stroke-width="1.2"/></pattern>
      <radialGradient id="el" cx="22%" cy="18%" r="70%"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.35"/><stop offset="100%" stop-color="#D8D8D8" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="#D8D8D8"/><rect width="1920" height="1080" fill="url(#eg)"/><rect width="1920" height="1080" fill="url(#el)"/>`;

    if (variant === "M1") {
      hero = `<defs><radialGradient id="lm" cx="32%" cy="28%" r="70%"><stop offset="0%" stop-color="#F2FCD8"/><stop offset="55%" stop-color="#D8F0A8"/><stop offset="100%" stop-color="#9AC15E"/></radialGradient></defs>
        <circle cx="445" cy="320" r="82" fill="url(#lm)"/>
        <circle cx="1470" cy="740" r="64" fill="url(#lm)"/>
        <rect x="440" y="330" width="1040" height="420" rx="36" fill="#240C9C"/>`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 555, fontSize: 82, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#FFFFFF", accentFill: "#D8F0A8", maxChars: 20 });
    } else if (variant === "M2") {
      hero = `<defs><linearGradient id="bk" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FCE0A2"/><stop offset="50%" stop-color="#E49C30"/><stop offset="100%" stop-color="#9A6112"/></linearGradient>
        <radialGradient id="gg" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#F2BB6D" stop-opacity="0.72"/><stop offset="100%" stop-color="#F2BB6D" stop-opacity="0"/></radialGradient></defs>
        <circle cx="960" cy="340" r="142" fill="none" stroke="#111111" stroke-width="2.5" stroke-dasharray="6 8"/>
        <g transform="translate(860, 240) scale(0.84) rotate(-35 120 120)">
          <circle cx="74" cy="120" r="42" fill="url(#bk)" stroke="#754708" stroke-width="4"/><circle cx="74" cy="120" r="16" fill="#D8D8D8" stroke="#754708" stroke-width="3"/>
          <rect x="110" y="108" width="98" height="24" rx="8" fill="url(#bk)" stroke="#754708" stroke-width="4"/>
          <rect x="162" y="132" width="16" height="24" rx="4" fill="url(#bk)"/><rect x="188" y="132" width="14" height="18" rx="4" fill="url(#bk)"/>
        </g>
        <ellipse cx="960" cy="595" rx="220" ry="85" fill="url(#gg)"/>`;
      text = `<text x="960" y="635" text-anchor="middle" fill="#E49C30" font-family="Avenir Next, Helvetica Neue" font-size="136" font-weight="900">${esc(stat || accentWord || "0")}</text>
        ${renderHeadlineSvg({ text: String(headline || "").replace(/^0\s+/, ""), accentWord: "", x: 960, y: 760, fontSize: 78, fontFamily: "Georgia, Times New Roman", fontStyle: "italic", fontWeight: "700", fill: "#111111", accentFill: "#111111", maxChars: 24 })}`;
    } else if (variant === "M3") {
      hero = `<path d="M1200 220 L1212 254 L1246 266 L1212 278 L1200 312 L1188 278 L1154 266 L1188 254 Z" fill="#B16DB0"/>
        ${propArtSvg(propKey || "clipboard", "purple", 960, 395, 310, `ed3_${spec.id}`)}`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 705, fontSize: 102, fontFamily: "DIN Condensed, Arial Narrow, Helvetica Neue", fontWeight: "900", fill: "#111111", accentFill: "#7818C0", accentFontFamily: "Georgia", accentFontStyle: "italic", maxChars: 20 });
    } else if (variant === "M4") {
      const bars = [
        { x: 1120, h: 120, c1: "#6BC6CE", c2: "#4FA8B0" },
        { x: 1222, h: 185, c1: "#9880DC", c2: "#7860C0" },
        { x: 1324, h: 255, c1: "#EA8CAD", c2: "#D86C90" },
        { x: 1426, h: 330, c1: "#E49C3C", c2: "#D84830" },
      ];
      hero = `<defs>${bars.map((b, i) => `<linearGradient id="br${i}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="${b.c1}"/><stop offset="100%" stop-color="${b.c2}"/></linearGradient>`).join("")}</defs>
        ${bars.map((b, i) => `<rect x="${b.x}" y="${740 - b.h}" width="78" height="${b.h}" rx="12" fill="url(#br${i})"/>`).join("")}
        <path d="M1135 580 L1255 505 L1365 445 L1475 355 M1440 355 H1478 V393" fill="none" stroke="#111111" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
      const chipEls = (chips.length ? chips : ["YouTube", "LinkedIn", "X"]).slice(0, 3)
        .map((c, i) => `<rect x="${340 + i * 218}" y="645" width="200" height="58" rx="6" fill="rgba(255,255,255,0.72)" stroke="#222222" stroke-width="2.5" stroke-dasharray="8 6"/>
          <text x="${440 + i * 218}" y="683" text-anchor="middle" fill="#111111" font-family="Helvetica Neue" font-size="25" font-weight="800">${esc(c)}</text>`).join("");
      text = `${renderHeadlineSvg({ text: headline, accentWord, x: 340, y: 470, anchor: "start", fontSize: 80, fontFamily: "Georgia, Times New Roman", fontStyle: "italic", fontWeight: "700", fill: "#111111", accentFill: "#24546C", maxChars: 16 })}${chipEls}`;
    } else if (variant === "M5") {
      hero = `<path d="M360 760 Q960 280 1560 760" fill="none" stroke="#8A8A8A" stroke-width="3" opacity="0.6"/>
        <path d="M420 320 Q960 760 1500 320" fill="none" stroke="#8A8A8A" stroke-width="3" opacity="0.6"/>
        <path d="M460 290 L470 316 L496 326 L470 336 L460 362 L450 336 L424 326 L450 316 Z" fill="#4A1E48"/>
        <path d="M1450 690 L1460 716 L1486 726 L1460 736 L1450 762 L1440 736 L1414 726 L1440 716 Z" fill="#4A1E48"/>`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 555, fontSize: 92, fontFamily: "Georgia, Times New Roman", fontStyle: "italic", fontWeight: "700", fill: "#111111", accentFill: "#24546C", accentFontFamily: "Helvetica Neue", accentFontStyle: "normal", maxChars: 20 });
    } else {
      // M6 Archery target
      hero = `<g transform="translate(360, 355) scale(1.25)">
        <g transform="rotate(-8 130 140)">
          <ellipse cx="130" cy="144" rx="92" ry="96" fill="#9C2424" stroke="#6E1616" stroke-width="4"/>
          <ellipse cx="130" cy="144" rx="70" ry="74" fill="#FFFFFF"/>
          <ellipse cx="130" cy="144" rx="48" ry="51" fill="#9C2424"/>
          <ellipse cx="130" cy="144" rx="26" ry="28" fill="#FFFFFF"/>
          <ellipse cx="130" cy="144" rx="12" ry="13" fill="#9C2424"/>
        </g>
        <line x1="130" y1="142" x2="232" y2="68" stroke="#222222" stroke-width="7" stroke-linecap="round"/>
        <polygon points="122,148 144,142 134,128" fill="#111111"/>
        <polygon points="214,82 238,50 246,72" fill="#24546C"/>
      </g>`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 1185, y: 550, fontSize: 102, fontFamily: "DIN Condensed, Arial Narrow, Helvetica Neue", fontWeight: "900", fill: "#111111", accentFill: "#24546C", uppercase: true, maxChars: 14 });
    }
  }

  // ── 3. GRAY COLLAGE ──
  else if (style === "Gray_Collage") {
    bg = `<defs><radialGradient id="gcbg" cx="50%" cy="44%" r="72%"><stop offset="0%" stop-color="#EEEEEE"/><stop offset="64%" stop-color="#C8C4C3"/><stop offset="100%" stop-color="#9B9493"/></radialGradient></defs>
      <rect width="1920" height="1080" fill="url(#gcbg)"/>
      <path d="M-80 860 Q960 220 2000 860" fill="none" stroke="#222222" stroke-width="4" opacity="0.22"/>
      <path d="M-80 240 Q960 760 2000 240" fill="none" stroke="#222222" stroke-width="2.5" stroke-dasharray="10 12" opacity="0.22"/>`;

    if (variant === "M1" || variant === "M5") {
      hero = `${variant === "M5" ? `<circle cx="960" cy="400" r="188" fill="none" stroke="#222222" stroke-width="2.5" stroke-dasharray="14 10" opacity="0.5"/>` : ""}
        ${propArtSvg(propKey || "push_button", "gray", 960, 400, 315, `gc_${spec.id}`)}`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 715, fontSize: 88, fontFamily: "Georgia, Times New Roman", fontWeight: "700", fill: "#222222", accentFill: "#111111", accentFontStyle: "italic", maxChars: 22 });
    } else if (variant === "M2") {
      hero = ["Pricing", "Reviews", "Features", "Traffic"]
        .map((lbl, i) => {
          const x = 350 + (i % 2) * 236;
          const y = 370 + Math.floor(i / 2) * 168;
          const dark = i % 2 === 1;
          return `<rect x="${x}" y="${y}" width="214" height="146" rx="16" fill="${dark ? "#222222" : "#DCD9D8"}" stroke="#222222" stroke-width="2"/>
            <text x="${x + 107}" y="${y + 84}" text-anchor="middle" fill="${dark ? "#EEEEEE" : "#222222"}" font-family="Helvetica Neue" font-size="30" font-weight="800">${lbl}</text>`;
        })
        .join("");
      text = renderHeadlineSvg({ text: headline, accentWord, x: 1210, y: 545, fontSize: 84, fontFamily: "Georgia, Times New Roman", fontWeight: "700", fill: "#222222", accentFill: "#111111", accentFontStyle: "italic", maxChars: 14 });
    } else if (variant === "M3") {
      hero = `<text x="960" y="515" text-anchor="middle" fill="#222222" font-family="Georgia, Times New Roman" font-size="184" font-weight="700">${esc(stat || accentWord || "2 HRS")}</text>`;
      text = renderHeadlineSvg({ text: headline, accentWord: "", x: 960, y: 690, fontSize: 64, fontFamily: "Helvetica Neue", fontWeight: "800", fill: "#2E2C2B", accentFill: "#2E2C2B", maxChars: 28 });
    } else if (variant === "M4") {
      const list = (chips.length ? chips : ["Analytics", "Editing", "GUI Only"]).slice(0, 3);
      hero = list
        .map((ch, i) => {
          const x = 420 + i * 370;
          const y = 515 + (i - 1) * 18;
          const dark = i === 1;
          return `<g transform="rotate(${(i - 1) * 2.5} ${x + 165} ${y + 110})">
            <rect x="${x}" y="${y}" width="330" height="220" rx="18" fill="${dark ? "#222222" : "#EAE8E6"}" stroke="#222222" stroke-width="2.5"/>
            <text x="${x + 165}" y="${y + 78}" text-anchor="middle" fill="${dark ? "#B5B2AF" : "#686563"}" font-family="Menlo" font-size="22">0${i + 1}</text>
            <text x="${x + 165}" y="${y + 135}" text-anchor="middle" fill="${dark ? "#FFFFFF" : "#222222"}" font-family="Helvetica Neue" font-size="34" font-weight="800">${esc(ch)}</text>
          </g>`;
        })
        .join("");
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 375, fontSize: 84, fontFamily: "Georgia, Times New Roman", fontWeight: "700", fill: "#222222", accentFill: "#111111", accentFontStyle: "italic", maxChars: 24 });
    } else {
      // M6 Split two-half panel
      const [p1, p2] = String(propKey || "crumpled_paper|clean_table").split("|");
      hero = `<rect x="350" y="260" width="608" height="470" rx="20" fill="#DCD9D7" stroke="#222222" stroke-width="3"/>
        <rect x="962" y="260" width="608" height="470" rx="20" fill="#B7B2B0" stroke="#222222" stroke-width="3"/>
        ${propArtSvg(p1, "gray", 654, 480, 240, `g6a_${spec.id}`)}
        ${propArtSvg(p2 || "clean_table", "gray", 1266, 480, 240, `g6b_${spec.id}`)}`;
      text = `<rect x="460" y="705" width="1000" height="92" rx="16" fill="#222222"/>
        ${renderHeadlineSvg({ text: headline, accentWord: "", x: 960, y: 768, fontSize: 48, fontFamily: "Georgia, Times New Roman", fontWeight: "700", fill: "#FFFFFF", accentFill: "#FFFFFF", maxChars: 34 })}`;
    }
  }

  // ── 4. LIGHT FLAT KINETIC (pure flat 2D vector, zero 3D/grain) ──
  else if (style === "Light_Flat_Kinetic") {
    bg = `<rect width="1920" height="1080" fill="#FCFCFC"/>
      <circle cx="960" cy="540" r="320" fill="none" stroke="#EFEFEF" stroke-width="2.5"/>
      <circle cx="960" cy="540" r="490" fill="none" stroke="#F3F3F3" stroke-width="2.5"/>`;

    if (variant === "M1") {
      hero = `<circle cx="960" cy="390" r="132" fill="none" stroke="#EAEAEA" stroke-width="14"/>
        <path d="M960 258 A132 132 0 1 1 835 434" fill="none" stroke="#F5A623" stroke-width="14" stroke-linecap="round"/>
        <circle cx="960" cy="258" r="14" fill="#3CBCE4"/><circle cx="1092" cy="390" r="14" fill="#3CBCE4"/>
        <line x1="960" y1="390" x2="1040" y2="335" stroke="#040404" stroke-width="10" stroke-linecap="round"/>
        <circle cx="960" cy="390" r="16" fill="#040404"/>`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 695, fontSize: 80, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#040404", accentFill: "#FC545C", maxChars: 24 });
    } else if (variant === "M3") {
      hero = ["“Fast setup”", "“Clear ROI”", "“Zero friction”"]
        .map((q, i) => {
          const x = 420 + i * 370;
          return `<rect x="${x}" y="310" width="340" height="190" rx="20" fill="#FFFFFF" stroke="#E4E4E4" stroke-width="3"/>
            <text x="${x + 170}" y="388" text-anchor="middle" fill="#22C55E" font-size="36" letter-spacing="4">★★★★★</text>
            <text x="${x + 170}" y="452" text-anchor="middle" fill="#040404" font-family="Helvetica Neue" font-size="30" font-weight="800">${q}</text>`;
        })
        .join("");
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 675, fontSize: 82, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#040404", accentFill: "#1E88E5", maxChars: 24 });
    } else if (variant === "M4") {
      hero = `<circle cx="960" cy="400" r="144" fill="none" stroke="#D0D0D0" stroke-width="16"/>
        <circle cx="960" cy="400" r="144" fill="none" stroke="#FC6C4C" stroke-width="16" stroke-dasharray="720 190" stroke-linecap="round"/>
        <text x="960" y="426" text-anchor="middle" fill="#040404" font-family="Helvetica Neue" font-size="82" font-weight="900">${esc(stat || accentWord || "$100")}</text>`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 695, fontSize: 80, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#040404", accentFill: "#FC6C4C", maxChars: 24 });
    } else if (variant === "M5") {
      const list = (icons.length ? icons : ["graph", "thumb", "check"]).slice(0, 3);
      const startX = 960 - ((list.length - 1) * 230) / 2;
      hero = `${list.length > 1 ? `<line x1="${startX}" y1="395" x2="${startX + (list.length - 1) * 230}" y2="395" stroke="#040404" stroke-width="5"/>` : ""}
        ${list
          .map((ic, i) => {
            const cx = startX + i * 230;
            return `<polygon points="${cx},325 ${cx + 62},360 ${cx + 62},430 ${cx},465 ${cx - 62},430 ${cx - 62},360" fill="#3CBCE4"/>
              ${flatGlyphPath(ic, "#FFFFFF", cx, 395, 52)}`;
          })
          .join("")}`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 660, fontSize: 82, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#040404", accentFill: "#1E88E5", maxChars: 24 });
    } else if (variant === "M6") {
      const list = (chips.length ? chips : ["Step One", "Step Two"]).slice(0, 3);
      const pillW = 320;
      const gap = 28;
      const totalW = list.length * pillW + (list.length - 1) * gap;
      const sx = 960 - totalW / 2;
      hero = list
        .map((ch, i) => {
          const x = sx + i * (pillW + gap);
          const filled = i % 2 === 0;
          return `<rect x="${x}" y="340" width="${pillW}" height="82" rx="41" fill="${filled ? "#FC545C" : "#FFFFFF"}" stroke="#FC545C" stroke-width="5"/>
            <text x="${x + pillW / 2}" y="393" text-anchor="middle" fill="${filled ? "#FFFFFF" : "#FC545C"}" font-family="Helvetica Neue" font-size="32" font-weight="800">${esc(ch)}</text>`;
        })
        .join("");
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 615, fontSize: 86, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#040404", accentFill: "#FC6C4C", accentFontFamily: "Georgia", accentFontStyle: "italic", maxChars: 24 });
    } else if (variant === "M7") {
      hero = `<rect x="810" y="345" width="300" height="8" rx="4" fill="#1E88E5" opacity="0.25"/>`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 555, fontSize: 98, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#1E88E5", accentFill: "#FC545C", accentFontFamily: "Georgia", accentFontStyle: "italic", maxChars: 18 });
    } else {
      // M8 hand-drawn orange ellipse
      hero = `<ellipse cx="960" cy="540" rx="470" ry="138" fill="none" stroke="#E8892B" stroke-width="7" transform="rotate(-2 960 540)"/>`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 558, fontSize: 92, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#040404", accentFill: "#FC545C", accentFontFamily: "Georgia", accentFontStyle: "italic", maxChars: 20 });
    }
  }

  // ── 5. MONO PAPER EXPLAINER ──
  else if (style === "Mono_Paper_Explainer") {
    bg = `<defs>
      <pattern id="mg" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M 44 0 L 0 0 0 44" fill="none" stroke="#767674" stroke-width="1" stroke-dasharray="4 4" opacity="0.28"/></pattern>
      <radialGradient id="mv" cx="50%" cy="50%" r="72%"><stop offset="56%" stop-color="#FDFBF7" stop-opacity="0"/><stop offset="100%" stop-color="#767674" stop-opacity="0.24"/></radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="#FDFBF7"/><rect width="1920" height="1080" fill="url(#mg)"/><rect width="1920" height="1080" fill="url(#mv)"/>`;

    if (variant === "M1") {
      hero = propArtSvg(propKey || "folders", "mono", 960, 405, 310, `mp1_${spec.id}`);
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 715, fontSize: 86, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#1E1E1E", accentFill: "#666664", maxChars: 22 });
    } else if (variant === "M2") {
      const list = (chips.length ? chips : ["Step 1", "Step 2", "Step 3"]).slice(0, 3);
      hero = `<defs><radialGradient id="nd" cx="32%" cy="28%" r="70%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="65%" stop-color="#D4D1CB"/><stop offset="100%" stop-color="#8A8782"/></radialGradient></defs>
        <line x1="600" y1="395" x2="1320" y2="395" stroke="#1E1E1E" stroke-width="5"/>
        ${list
          .map((ch, i) => {
            const cx = 600 + i * 360;
            return `<circle cx="${cx}" cy="395" r="74" fill="url(#nd)" stroke="#1E1E1E" stroke-width="3.5"/>
              <text x="${cx}" y="412" text-anchor="middle" fill="#1E1E1E" font-family="Helvetica Neue" font-size="44" font-weight="900">0${i + 1}</text>
              <text x="${cx}" y="520" text-anchor="middle" fill="#1E1E1E" font-family="Helvetica Neue" font-size="28" font-weight="800">${esc(ch)}</text>`;
          })
          .join("")}`;
      text = renderHeadlineSvg({ text: headline, accentWord: "", x: 960, y: 705, fontSize: 80, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#1E1E1E", accentFill: "#1E1E1E", maxChars: 24 });
    } else if (variant === "M3") {
      const [p1, p2] = String(propKey || "Stopwatch|Checklist").split("|");
      hero = `<rect x="440" y="300" width="440" height="270" rx="24" fill="#EFECE6" stroke="#1E1E1E" stroke-width="3.5"/>
        <text x="660" y="400" text-anchor="middle" fill="#808080" font-family="Menlo" font-size="22">BEFORE</text>
        <text x="660" y="472" text-anchor="middle" fill="#1E1E1E" font-family="Helvetica Neue" font-size="42" font-weight="900">${esc(p1)}</text>
        <text x="960" y="455" text-anchor="middle" fill="#1E1E1E" font-family="Helvetica Neue" font-size="60" font-weight="900">→</text>
        <rect x="1040" y="300" width="440" height="270" rx="24" fill="#1E1E1E"/>
        <text x="1260" y="400" text-anchor="middle" fill="#B5B3AE" font-family="Menlo" font-size="22">AFTER</text>
        <text x="1260" y="472" text-anchor="middle" fill="#FDFBF7" font-family="Helvetica Neue" font-size="42" font-weight="900">${esc(p2 || "Done")}</text>`;
      text = renderHeadlineSvg({ text: headline, accentWord: "", x: 960, y: 715, fontSize: 78, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#1E1E1E", accentFill: "#1E1E1E", maxChars: 24 });
    } else if (variant === "M4") {
      hero = `<rect x="660" y="280" width="600" height="260" rx="34" fill="#222222"/>
        <text x="960" y="460" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica Neue" font-size="146" font-weight="900">${esc(stat || accentWord || "#1")}</text>`;
      text = renderHeadlineSvg({ text: headline, accentWord: "", x: 960, y: 695, fontSize: 78, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#1E1E1E", accentFill: "#1E1E1E", maxChars: 24 });
    } else if (variant === "M5") {
      const list = (chips.length ? chips : ["Page 1", "Page 2", "Page 3"]).slice(0, 3);
      hero = list
        .map((ch, i) => {
          const offset = i - (list.length - 1) / 2;
          const cx = 960 + offset * 280;
          const dark = i === list.length - 1;
          return `<g transform="rotate(${offset * 6} ${cx} 420)">
            <rect x="${cx - 155}" y="315" width="310" height="210" rx="20" fill="${dark ? "#1E1E1E" : "#EFECE6"}" stroke="#1E1E1E" stroke-width="3"/>
            <text x="${cx}" y="432" text-anchor="middle" fill="${dark ? "#FDFBF7" : "#1E1E1E"}" font-family="Helvetica Neue" font-size="34" font-weight="800">${esc(ch)}</text>
          </g>`;
        })
        .join("");
      text = renderHeadlineSvg({ text: headline, accentWord: "", x: 960, y: 705, fontSize: 78, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#1E1E1E", accentFill: "#1E1E1E", maxChars: 24 });
    } else {
      // M6
      hero = propArtSvg(propKey || "fishing_hook", "mono", 960, 365, 240, `mp6_${spec.id}`);
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 660, fontSize: 84, fontFamily: "Georgia, Times New Roman", fontWeight: "700", fill: "#1E1E1E", accentFill: "#5E5E5C", maxChars: 24 });
    }
  }

  // ── 6. OFFWHITE COLLAGE ──
  else {
    bg = `<defs><pattern id="owd" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="15" cy="15" r="1.4" fill="rgba(10,10,10,0.16)"/></pattern></defs>
      <rect width="1920" height="1080" fill="#EEEBEF"/><rect width="1920" height="1080" fill="url(#owd)"/>
      <circle cx="960" cy="540" r="340" fill="none" stroke="#0A0A0A" stroke-width="2.5" stroke-dasharray="6 10" opacity="0.28"/>`;

    if (variant === "M1") {
      hero = `<text x="530" y="645" text-anchor="middle" fill="#C8202A" font-family="DIN Condensed, Arial Narrow, Helvetica Neue" font-size="310" font-weight="900">${esc(stat || "3")}</text>`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 700, y: 550, anchor: "start", fontSize: 84, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#0A0A0A", accentFill: "#C8202A", accentFontFamily: "Georgia", accentFontStyle: "italic", maxChars: 17 });
    } else if (variant === "M2" || variant === "M6") {
      hero = propArtSvg(propKey || "mic_wave", "offwhite", 960, 400, 315, `ow_${spec.id}`, true);
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 715, fontSize: 84, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#0A0A0A", accentFill: "#C8202A", accentFontFamily: "Georgia", accentFontStyle: "italic", maxChars: 22 });
    } else if (variant === "M3") {
      const [p1, p2] = String(propKey || "line_graph_dip|thumbnail_tile").split("|");
      hero = `${propArtSvg(p1, "offwhite", 680, 405, 265, `ow3a_${spec.id}`)}
        <text x="960" y="428" text-anchor="middle" fill="#C8202A" font-family="DIN Condensed, Arial Narrow" font-size="72" font-weight="900">VS</text>
        ${propArtSvg(p2 || "thumbnail_tile", "offwhite", 1240, 405, 265, `ow3b_${spec.id}`)}`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 710, fontSize: 80, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#0A0A0A", accentFill: "#C8202A", accentFontFamily: "Georgia", accentFontStyle: "italic", maxChars: 24 });
    } else if (variant === "M4") {
      hero = `<circle cx="960" cy="400" r="185" fill="none" stroke="#0A0A0A" stroke-width="4" stroke-dasharray="10 10"/>
        <text x="960" y="454" text-anchor="middle" fill="#C8202A" font-family="DIN Condensed, Arial Narrow" font-size="162" font-weight="900">${esc(stat || accentWord || "5 MIN")}</text>`;
      text = renderHeadlineSvg({ text: headline, accentWord: "", x: 960, y: 710, fontSize: 80, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#0A0A0A", accentFill: "#0A0A0A", maxChars: 24 });
    } else {
      // M5 card 1 struck by red line + card 2
      const c1 = chips[0] || "Old Way";
      const c2 = chips[1] || "New Way";
      hero = `<rect x="430" y="340" width="460" height="170" rx="20" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="3.5"/>
        <text x="660" y="438" text-anchor="middle" fill="#666666" font-family="Helvetica Neue" font-size="36" font-weight="800">${esc(c1)}</text>
        <line x1="455" y1="448" x2="865" y2="402" stroke="#C8202A" stroke-width="9" stroke-linecap="round"/>
        <rect x="970" y="328" width="500" height="194" rx="20" fill="#0A0A0A"/>
        <text x="1220" y="438" text-anchor="middle" fill="#FFFFFF" font-family="Helvetica Neue" font-size="38" font-weight="900">${esc(c2)}</text>`;
      text = renderHeadlineSvg({ text: headline, accentWord, x: 960, y: 690, fontSize: 82, fontFamily: "Helvetica Neue", fontWeight: "900", fill: "#0A0A0A", accentFill: "#C8202A", maxChars: 24 });
    }
  }

  return {
    bgSvg: wrapSvg(bg),
    heroSvg: wrapSvg(hero),
    textSvg: wrapSvg(text),
  };
};

// ═════════════════════════════════════════════════════════════════════════════
// PROCESS HELPERS (rsvg-convert + ffmpeg)
// ═════════════════════════════════════════════════════════════════════════════
const runProc = (cmd, cmdArgs, stdinBuf = null) =>
  new Promise((resolve, reject) => {
    const p = spawn(cmd, cmdArgs, { stdio: ["pipe", "pipe", "pipe"] });
    const out = [];
    const err = [];
    p.stdout.on("data", (d) => out.push(d));
    p.stderr.on("data", (d) => err.push(d));
    p.on("error", reject);
    p.on("close", (code) => {
      if (code === 0) resolve(Buffer.concat(out));
      else reject(new Error(`${cmd} exited ${code}: ${Buffer.concat(err).toString().slice(-500)}`));
    });
    if (stdinBuf) p.stdin.write(stdinBuf);
    p.stdin.end();
  });

const rasterizeSvg = async (svgStr, outPng) => {
  await runProc("rsvg-convert", ["-w", "1920", "-h", "1080", "-f", "png", "-o", outPng], Buffer.from(svgStr, "utf8"));
};

const pickBgm = (style, dur) => {
  if (style === "Reel_Kinetic_Cream_Black") return path.join(audioDir, "bgm_120bpm.wav");
  if (style === "Editorial_Kinetic_Grid") return path.join(audioDir, "bgm_114bpm.wav");
  if (style === "Light_Flat_Kinetic") return path.join(audioDir, "bgm_71bpm.wav");
  return path.join(audioDir, dur >= 5 ? "bgm_openverse_5s.wav" : "bgm_openverse_4s.wav");
};

const renderClip = async (spec, workDir) => {
  const outDir = path.join(batchOutputDir, spec.timeline);
  fs.mkdirSync(outDir, { recursive: true });
  const outMp4 = path.join(outDir, spec.filename);
  if (!isTestQa && fs.existsSync(outMp4) && fs.statSync(outMp4).size > 15000) {
    return { skipped: true, outMp4 };
  }

  const clipTmp = path.join(workDir, `clip_${spec.id}`);
  fs.mkdirSync(clipTmp, { recursive: true });
  const bgPng = path.join(clipTmp, "bg.png");
  const heroPng = path.join(clipTmp, "hero.png");
  const textPng = path.join(clipTmp, "text.png");

  const { bgSvg, heroSvg, textSvg } = buildLayers(spec);
  await Promise.all([rasterizeSvg(bgSvg, bgPng), rasterizeSvg(heroSvg, heroPng), rasterizeSvg(textSvg, textPng)]);

  const dur = Number(spec.duration || 4);
  const fps = Number(spec.fps || 30);
  const popSec = Math.min(Number(spec.popSec || 1.2), Math.max(0.8, dur - 0.8));
  const fadeOutSt = Math.max(0.5, dur - 0.55).toFixed(2);
  const popMs = Math.round(popSec * 1000);
  const tickMs = Math.round(Math.min(popSec + 0.25, dur - 0.65) * 1000);

  const bgmWav = pickBgm(spec.style, dur);
  const whooshWav = path.join(audioDir, "airy_whoosh.wav");
  const popWav = path.join(
    audioDir,
    spec.style === "Offwhite_Collage" || spec.style === "Reel_Kinetic_Cream_Black" ? "tactile_thump.wav" : "soft_pop.wav"
  );
  const hasCounter = Boolean(spec.stat) && ["M2", "M3", "M4"].includes(spec.variant);
  const tickWav = path.join(audioDir, hasCounter ? "tick_counter.wav" : "crisp_tick.wav");

  // Smooth cubic ease-out motion in FFmpeg overlay expressions (0.0-0.6s SNAP-IN, pop at popSec, final 0.6s static hold)
  const heroYExpr = `if(lt(t,0.55), 68*pow(1-t/0.55,3), if(between(t,${popSec.toFixed(2)},${(popSec + 0.28).toFixed(2)}), -10*sin((t-${popSec.toFixed(2)})/0.28*PI), 0))`;
  const textYExpr = `if(lt(t,0.22), 52, if(lt(t,0.72), 52*pow(1-(t-0.22)/0.50,3), 0))`;

  const filterComplex = [
    `[0:v]format=rgba[bg]`,
    `[1:v]format=rgba,fade=t=in:st=0.04:d=0.22:alpha=1[hr]`,
    `[2:v]format=rgba,fade=t=in:st=0.22:d=0.26:alpha=1[tx]`,
    `[bg][hr]overlay=x=0:y='${heroYExpr}':shortest=1[v1]`,
    `[v1][tx]overlay=x=0:y='${textYExpr}':shortest=1,format=yuv420p[vout]`,
    `[3:a]aloop=loop=-1:size=2e+09,atrim=0:${dur},asetpts=PTS-STARTPTS,volume=0.26,afade=t=in:st=0:d=0.2,afade=t=out:st=${fadeOutSt}:d=0.55[a0]`,
    `[4:a]adelay=120|120,volume=0.45[a1]`,
    `[5:a]adelay=${popMs}|${popMs},volume=0.70[a2]`,
    `[6:a]adelay=${tickMs}|${tickMs},volume=0.38[a3]`,
    `[a0][a1][a2][a3]amix=inputs=4:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.95[aout]`,
  ].join(";");

  const ffArgs = [
    "-y",
    "-v",
    "error",
    "-loop",
    "1",
    "-framerate",
    String(fps),
    "-t",
    String(dur),
    "-i",
    bgPng,
    "-loop",
    "1",
    "-framerate",
    String(fps),
    "-t",
    String(dur),
    "-i",
    heroPng,
    "-loop",
    "1",
    "-framerate",
    String(fps),
    "-t",
    String(dur),
    "-i",
    textPng,
    "-i",
    bgmWav,
    "-i",
    whooshWav,
    "-i",
    popWav,
    "-i",
    tickWav,
    "-filter_complex",
    filterComplex,
    "-map",
    "[vout]",
    "-map",
    "[aout]",
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "19",
    "-pix_fmt",
    "yuv420p",
    "-r",
    String(fps),
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-ac",
    "2",
    "-ar",
    "48000",
    "-t",
    String(dur),
    "-movflags",
    "+faststart",
    outMp4,
  ];

  await runProc("ffmpeg", ffArgs);
  fs.rmSync(clipTmp, { recursive: true, force: true });
  return { skipped: false, outMp4 };
};

// ═════════════════════════════════════════════════════════════════════════════
// MAIN EXECUTION
// ═════════════════════════════════════════════════════════════════════════════
const allSpecs = JSON.parse(fs.readFileSync(specsPath, "utf8"));
const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "broll_svg_"));

try {
  if (isTestQa) {
    const qaDir = path.join(templateDir, "out", "qa_stills");
    fs.mkdirSync(qaDir, { recursive: true });
    const seen = new Set();
    const picks = [];
    for (const s of allSpecs) {
      if (!seen.has(s.style)) {
        seen.add(s.style);
        picks.push(s);
      }
    }
    for (const s of picks) {
      const { outMp4 } = await renderClip(s, workDir);
      const stillPng = path.join(qaDir, `${s.id}_${s.style}_${s.variant}.png`);
      await runProc("ffmpeg", ["-y", "-v", "error", "-sseof", "-0.3", "-i", outMp4, "-frames:v", "1", stillPng]);
      console.log(`QA OK: ${s.id} (${s.style}:${s.variant}) -> ${stillPng}`);
    }
  } else {
    const specs = timelineArg ? allSpecs.filter((s) => s.timeline === timelineArg) : allSpecs;
    console.log(`Rendering ${specs.length} clips with ${workersArg} parallel workers...`);
    const tStart = Date.now();
    let idx = 0;
    let rendered = 0;
    let skipped = 0;

    const worker = async () => {
      while (idx < specs.length) {
        const myIdx = idx++;
        const spec = specs[myIdx];
        const t0 = Date.now();
        const res = await renderClip(spec, workDir);
        if (res.skipped) {
          skipped++;
        } else {
          rendered++;
          const dt = ((Date.now() - t0) / 1000).toFixed(1);
          const total = ((Date.now() - tStart) / 1000).toFixed(0);
          if (rendered % 10 === 0 || rendered <= 5 || myIdx === specs.length - 1) {
            console.log(`[${rendered + skipped}/${specs.length}] ${spec.timeline}/${spec.filename} (${dt}s, elapsed ${total}s)`);
          }
        }
      }
    };

    await Promise.all(Array.from({ length: workersArg }, () => worker()));
    console.log(`DONE: rendered=${rendered}, skipped=${skipped}, total=${specs.length}, elapsed=${((Date.now() - tStart) / 1000).toFixed(1)}s`);
  }
} finally {
  fs.rmSync(workDir, { recursive: true, force: true });
}
