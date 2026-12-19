import React from "react";

// Palette presets by rendering mode
const PALETTES = {
  purple: {
    mainA: "#A245E8",
    mainB: "#7818C0",
    mainC: "#4E0B85",
    side: "#5A1196",
    accent: "#E0B8FF",
    stroke: "#3D076B",
    glassA: "#E7C6FF",
    glassB: "#9A52D8",
    shadow: "rgba(62, 12, 108, 0.28)",
  },
  gray: {
    mainA: "#E6E4E2",
    mainB: "#B5B2AF",
    mainC: "#757270",
    side: "#686563",
    accent: "#FFFFFF",
    stroke: "#2E2C2B",
    glassA: "#F2F1F0",
    glassB: "#9C9895",
    shadow: "rgba(0, 0, 0, 0.25)",
  },
  mono: {
    mainA: "#F0EEEA",
    mainB: "#BDBAB4",
    mainC: "#696763",
    side: "#575552",
    accent: "#FFFFFF",
    stroke: "#262523",
    glassA: "#F7F5F0",
    glassB: "#9B9892",
    shadow: "rgba(30, 30, 28, 0.22)",
  },
  offwhite: {
    mainA: "#D8D6D9",
    mainB: "#9D9A9F",
    mainC: "#535055",
    side: "#3E3C40",
    accent: "#C8202A",
    stroke: "#141416",
    glassA: "#ECEAEF",
    glassB: "#89868B",
    shadow: "rgba(10, 10, 12, 0.22)",
  },
  dark: {
    mainA: "#34363C",
    mainB: "#1F2024",
    mainC: "#111214",
    side: "#16171A",
    accent: "#FF0708",
    stroke: "#484A52",
    glassA: "#2E3036",
    glassB: "#18191D",
    shadow: "rgba(0, 0, 0, 0.45)",
  },
};

export const PropArt = ({ propKey = "", mode = "gray", size = 260, uid = "p1", showRedStamp = false }) => {
  const pal = PALETTES[mode] || PALETTES.gray;
  const gMain = `${uid}_m`;
  const gSide = `${uid}_s`;
  const gGlass = `${uid}_g`;
  const gRed = `${uid}_r`;

  const key = String(propKey || "").toLowerCase().trim();

  const renderShape = () => {
    // ── EDITORIAL PURPLE & GENERIC 2.5D PROPS ──
    if (key === "clipboard" || key === "checklist") {
      return (
        <g>
          <rect x="64" y="42" width="152" height="196" rx="18" fill={`url(#${gSide})`} transform="translate(10,8)" />
          <rect x="64" y="42" width="152" height="196" rx="18" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <rect x="82" y="68" width="116" height="152" rx="10" fill="#FFFFFF" opacity="0.92" />
          <rect x="106" y="26" width="68" height="32" rx="10" fill={pal.side} stroke={pal.stroke} strokeWidth="2.5" />
          <circle cx="140" cy="40" r="6" fill={pal.accent} />
          {[96, 134, 172].map((y, idx) => (
            <g key={y}>
              <rect x="96" y={y} width="20" height="20" rx="5" fill={idx < 2 ? pal.mainB : "none"} stroke={pal.mainB} strokeWidth="3" />
              {idx < 2 && <path d={`M100 ${y + 10} l4 4 l8 -9`} fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
              <rect x="128" y={y + 4} width={idx === 2 ? 42 : 56} height="10" rx="5" fill={pal.mainC} opacity="0.45" />
            </g>
          ))}
        </g>
      );
    }

    if (key === "battery") {
      return (
        <g>
          <rect x="78" y="44" width="124" height="196" rx="22" fill={`url(#${gSide})`} transform="translate(10,8)" />
          <rect x="114" y="24" width="52" height="22" rx="6" fill={pal.side} stroke={pal.stroke} strokeWidth="2.5" />
          <rect x="78" y="44" width="124" height="196" rx="22" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <rect x="94" y="64" width="92" height="158" rx="12" fill="rgba(255,255,255,0.18)" />
          <rect x="102" y="168" width="76" height="44" rx="8" fill={pal.accent} />
          <rect x="102" y="118" width="76" height="40" rx="8" fill={pal.accent} opacity="0.7" />
          <path d="M148 74 L120 132 H142 L132 184 L164 122 H142 Z" fill="#FFFFFF" opacity="0.95" />
        </g>
      );
    }

    if (key === "speech_bubble") {
      return (
        <g>
          <path d="M46 66 C46 46 62 34 86 34 H194 C218 34 234 46 234 66 V154 C234 174 218 188 194 188 H122 L76 232 V188 H86 C62 188 46 174 46 154 Z" fill={`url(#${gSide})`} transform="translate(10,10)" />
          <path d="M46 66 C46 46 62 34 86 34 H194 C218 34 234 46 234 66 V154 C234 174 218 188 194 188 H122 L76 232 V188 H86 C62 188 46 174 46 154 Z" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <circle cx="102" cy="112" r="13" fill="#FFFFFF" opacity="0.92" />
          <circle cx="140" cy="112" r="13" fill="#FFFFFF" opacity="0.92" />
          <circle cx="178" cy="112" r="13" fill="#FFFFFF" opacity="0.92" />
        </g>
      );
    }

    if (key === "video_camera") {
      return (
        <g>
          <rect x="42" y="80" width="144" height="114" rx="22" fill={`url(#${gSide})`} transform="translate(8,10)" />
          <polygon points="186,112 242,78 242,196 186,162" fill={pal.side} stroke={pal.stroke} strokeWidth="3" strokeLinejoin="round" />
          <rect x="42" y="80" width="144" height="114" rx="22" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <circle cx="96" cy="137" r="32" fill={`url(#${gGlass})`} stroke={pal.stroke} strokeWidth="3" />
          <circle cx="96" cy="137" r="16" fill={pal.mainC} />
          <circle cx="88" cy="128" r="6" fill="#FFFFFF" opacity="0.8" />
          <circle cx="154" cy="106" r="8" fill={pal.accent} />
        </g>
      );
    }

    if (key === "microphone" || key === "mic_wave") {
      return (
        <g>
          <rect x="102" y="34" width="76" height="122" rx="38" fill={`url(#${gSide})`} transform="translate(8,6)" />
          <rect x="102" y="34" width="76" height="122" rx="38" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          {[62, 82, 102, 122].map((y) => (
            <line key={y} x1="114" y1={y} x2="166" y2={y} stroke={pal.stroke} strokeWidth="3" opacity="0.45" strokeLinecap="round" />
          ))}
          <path d="M76 122 C76 164 104 190 140 190 C176 190 204 164 204 122" fill="none" stroke={pal.stroke} strokeWidth="8" strokeLinecap="round" />
          <line x1="140" y1="190" x2="140" y2="232" stroke={pal.stroke} strokeWidth="9" strokeLinecap="round" />
          <line x1="98" y1="232" x2="182" y2="232" stroke={pal.stroke} strokeWidth="10" strokeLinecap="round" />
          {key === "mic_wave" && (
            <g>
              <path d="M52 72 Q36 96 52 120" fill="none" stroke="#C8202A" strokeWidth="6" strokeLinecap="round" />
              <path d="M228 72 Q244 96 228 120" fill="none" stroke="#C8202A" strokeWidth="6" strokeLinecap="round" />
              <circle cx="140" cy="144" r="7" fill="#C8202A" />
            </g>
          )}
        </g>
      );
    }

    if (key === "notepad" || key === "notebook_red" || key === "sticky_note") {
      const isSticky = key === "sticky_note";
      return (
        <g>
          <rect x="60" y="46" width="160" height="188" rx={isSticky ? 6 : 16} fill={`url(#${gSide})`} transform="translate(10,10)" />
          <rect x="60" y="46" width="160" height="188" rx={isSticky ? 6 : 16} fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          {!isSticky &&
            [80, 110, 140, 170, 200].map((x) => (
              <rect key={x} x={x - 5} y="32" width="10" height="28" rx="5" fill={pal.stroke} />
            ))}
          <rect x="82" y="88" width="116" height="12" rx="6" fill="#FFFFFF" opacity="0.88" />
          <rect x="82" y="118" width="94" height="12" rx="6" fill="#FFFFFF" opacity="0.78" />
          <rect x="82" y="148" width="108" height="12" rx="6" fill="#FFFFFF" opacity="0.78" />
          <rect x="82" y="178" width="70" height="12" rx="6" fill={key === "notebook_red" ? "#C8202A" : pal.accent} />
        </g>
      );
    }

    if (key === "magnifier") {
      return (
        <g>
          <line x1="172" y1="172" x2="232" y2="232" stroke={pal.side} strokeWidth="26" strokeLinecap="round" />
          <line x1="170" y1="170" x2="228" y2="228" stroke={pal.mainC} strokeWidth="18" strokeLinecap="round" />
          <circle cx="122" cy="122" r="76" fill={`url(#${gSide})`} transform="translate(8,8)" />
          <circle cx="122" cy="122" r="76" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="4" />
          <circle cx="122" cy="122" r="54" fill={`url(#${gGlass})`} stroke={pal.stroke} strokeWidth="3" />
          <path d="M90 98 A 38 38 0 0 1 136 82" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" opacity="0.75" />
        </g>
      );
    }

    // ── PADLOCK VARIANTS (Gray_Collage:M5, Mono:M1, Offwhite:M6) ──
    if (key.includes("padlock") || key === "bank_padlock") {
      return (
        <g>
          <path d="M92 122 V84 C92 52 114 34 140 34 C166 34 188 52 188 84 V122" fill="none" stroke={pal.stroke} strokeWidth="22" strokeLinecap="round" />
          <path d="M92 122 V84 C92 52 114 34 140 34 C166 34 188 52 188 84 V122" fill="none" stroke={pal.mainA} strokeWidth="10" strokeLinecap="round" />
          <rect x="64" y="114" width="152" height="124" rx="22" fill={`url(#${gSide})`} transform="translate(8,8)" />
          <rect x="64" y="114" width="152" height="124" rx="22" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <circle cx="140" cy="164" r="16" fill={pal.stroke} />
          <rect x="133" y="172" width="14" height="32" rx="6" fill={pal.stroke} />
          {key === "padlock_tag" && (
            <g transform="translate(170,185)">
              <rect x="0" y="0" width="66" height="34" rx="8" fill="#222222" />
              <text x="33" y="23" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800" fontFamily="Helvetica Neue, sans-serif">API</text>
            </g>
          )}
          {key === "padlock_code" && (
            <text x="140" y="106" textAnchor="middle" fill={pal.stroke} fontSize="22" fontWeight="800" fontFamily="Menlo, monospace">&lt;/&gt;</text>
          )}
          {key === "key_padlock" && (
            <g transform="translate(178,162) rotate(-32)">
              <circle cx="14" cy="14" r="14" fill="#FFFFFF" stroke={pal.stroke} strokeWidth="3" />
              <rect x="24" y="10" width="42" height="9" rx="3" fill="#FFFFFF" stroke={pal.stroke} strokeWidth="2.5" />
            </g>
          )}
          {showRedStamp && (
            <g transform="translate(176,102)">
              <circle cx="24" cy="24" r="24" fill="#C8202A" />
              <path d="M14 14 L34 34 M34 14 L14 34" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
            </g>
          )}
        </g>
      );
    }

    // ── GRAY COLLAGE M1 HERO PROPS ──
    if (key === "push_button") {
      return (
        <g>
          <ellipse cx="140" cy="186" rx="94" ry="38" fill={pal.side} stroke={pal.stroke} strokeWidth="3" />
          <ellipse cx="140" cy="174" rx="94" ry="38" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <ellipse cx="140" cy="156" rx="64" ry="26" fill={pal.mainC} />
          <rect x="76" y="114" width="128" height="42" fill={pal.mainC} />
          <ellipse cx="140" cy="114" rx="64" ry="26" fill={`url(#${gGlass})`} stroke={pal.stroke} strokeWidth="3" />
          <text x="140" y="121" textAnchor="middle" fill={pal.stroke} fontSize="20" fontWeight="900" fontFamily="Helvetica Neue, sans-serif">PUBLISH</text>
        </g>
      );
    }

    if (key === "cursor_arrow" || key === "cursor_clock") {
      return (
        <g>
          <polygon points="78,42 78,214 122,172 154,232 180,218 148,158 206,158" fill={pal.side} transform="translate(8,8)" />
          <polygon points="78,42 78,214 122,172 154,232 180,218 148,158 206,158" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="4" strokeLinejoin="round" />
          {key === "cursor_clock" && (
            <g transform="translate(166,46)">
              <circle cx="38" cy="38" r="34" fill="#FFFFFF" stroke="#C8202A" strokeWidth="6" />
              <line x1="38" y1="38" x2="38" y2="18" stroke="#141416" strokeWidth="5" strokeLinecap="round" />
              <line x1="38" y1="38" x2="54" y2="44" stroke="#C8202A" strokeWidth="5" strokeLinecap="round" />
            </g>
          )}
        </g>
      );
    }

    if (key === "glass_dome_send") {
      return (
        <g>
          <ellipse cx="140" cy="212" rx="92" ry="22" fill={pal.side} stroke={pal.stroke} strokeWidth="3" />
          <path d="M56 206 A 84 120 0 0 1 224 206 Z" fill={`url(#${gGlass})`} stroke={pal.stroke} strokeWidth="3" opacity="0.82" />
          <polygon points="104,132 184,112 138,176 130,148" fill={pal.stroke} />
          <path d="M84 134 A 56 84 0 0 1 132 94" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    }

    if (key === "swap_arrows") {
      return (
        <g>
          <path d="M54 114 H198 L166 82" fill="none" stroke={pal.stroke} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M226 168 H82 L114 200" fill="none" stroke={pal.mainC} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="140" cy="141" r="22" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="4" />
        </g>
      );
    }

    if (key === "marker_ring") {
      return (
        <g>
          <circle cx="140" cy="140" r="88" fill="none" stroke={pal.stroke} strokeWidth="14" strokeDasharray="18 14" />
          <circle cx="140" cy="140" r="52" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="4" />
          <circle cx="140" cy="140" r="18" fill={pal.stroke} />
        </g>
      );
    }

    // ── MONO PAPER M1 / M3 / M6 PROPS ──
    if (key === "folders") {
      return (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${i * 14 - 14}, ${i * 14 - 10})`}>
              <path d="M46 76 H112 L128 96 H226 V206 H46 Z" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" strokeLinejoin="round" />
            </g>
          ))}
        </g>
      );
    }

    if (key === "toy_blocks") {
      return (
        <g>
          {[
            { x: 56, y: 136, label: "A" },
            { x: 142, y: 136, label: "B" },
            { x: 99, y: 54, label: "C" },
          ].map((b) => (
            <g key={b.label}>
              <rect x={b.x + 8} y={b.y + 8} width="78" height="78" rx="14" fill={pal.side} />
              <rect x={b.x} y={b.y} width="78" height="78" rx="14" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
              <text x={b.x + 39} y={b.y + 52} textAnchor="middle" fill={pal.stroke} fontSize="36" fontWeight="900" fontFamily="Helvetica Neue, sans-serif">{b.label}</text>
            </g>
          ))}
        </g>
      );
    }

    if (key === "cloud_orb") {
      return (
        <g>
          <path d="M74 196 H204 C228 196 244 180 244 158 C244 138 228 122 208 120 C202 86 174 64 140 64 C104 64 76 90 74 124 C52 128 38 144 38 164 C38 182 54 196 74 196 Z" fill={`url(#${gSide})`} transform="translate(8,8)" />
          <path d="M74 196 H204 C228 196 244 180 244 158 C244 138 228 122 208 120 C202 86 174 64 140 64 C104 64 76 90 74 124 C52 128 38 144 38 164 C38 182 54 196 74 196 Z" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <circle cx="140" cy="138" r="24" fill={`url(#${gGlass})`} stroke={pal.stroke} strokeWidth="3" />
        </g>
      );
    }

    if (key === "rocket") {
      return (
        <g transform="rotate(32 140 140)">
          <path d="M140 30 C168 62 178 106 172 172 H108 C102 106 112 62 140 30 Z" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <polygon points="108,140 72,188 108,176" fill={pal.side} stroke={pal.stroke} strokeWidth="3" />
          <polygon points="172,140 208,188 172,176" fill={pal.side} stroke={pal.stroke} strokeWidth="3" />
          <circle cx="140" cy="108" r="18" fill={`url(#${gGlass})`} stroke={pal.stroke} strokeWidth="3" />
          <path d="M122 182 L140 232 L158 182 Z" fill={pal.stroke} opacity="0.7" />
        </g>
      );
    }

    if (key === "hourglass" || key === "hourglass_drop") {
      return (
        <g>
          <rect x="76" y="34" width="128" height="18" rx="7" fill={pal.stroke} />
          <rect x="76" y="228" width="128" height="18" rx="7" fill={pal.stroke} />
          <path d="M92 52 H188 C188 106 154 128 140 140 C126 128 92 106 92 52 Z" fill={`url(#${gGlass})`} stroke={pal.stroke} strokeWidth="3" />
          <path d="M92 228 H188 C188 174 154 152 140 140 C126 152 92 174 92 228 Z" fill={`url(#${gGlass})`} stroke={pal.stroke} strokeWidth="3" />
          <path d="M108 224 H172 L140 182 Z" fill={key === "hourglass_drop" ? "#C8202A" : pal.mainC} />
          {key === "hourglass_drop" && <circle cx="140" cy="158" r="6" fill="#C8202A" />}
        </g>
      );
    }

    if (key === "cracked_plug") {
      return (
        <g>
          <rect x="86" y="96" width="108" height="72" rx="18" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <rect x="108" y="48" width="16" height="48" rx="5" fill={pal.stroke} />
          <rect x="156" y="48" width="16" height="48" rx="5" fill={pal.stroke} />
          <path d="M140 168 V228" stroke={pal.stroke} strokeWidth="12" strokeLinecap="round" />
          <path d="M114 114 L144 134 L128 152 L160 164" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    }

    if (key === "fishing_hook") {
      return (
        <g>
          <path d="M140 34 V178 C140 212 114 234 86 228 C60 222 48 194 64 166 L82 180" fill="none" stroke={pal.stroke} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="140" cy="36" r="10" fill={pal.mainA} stroke={pal.stroke} strokeWidth="4" />
        </g>
      );
    }

    if (key === "untangle_cord") {
      return (
        <g>
          <path d="M40 140 C80 60 120 220 160 140 C190 80 220 140 246 140" fill="none" stroke={pal.stroke} strokeWidth="10" strokeLinecap="round" />
          <circle cx="40" cy="140" r="10" fill={pal.stroke} />
          <circle cx="246" cy="140" r="10" fill={pal.stroke} />
        </g>
      );
    }

    if (key === "blur_eye") {
      return (
        <g>
          <path d="M36 140 C72 78 208 78 244 140 C208 202 72 202 36 140 Z" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="4" />
          <circle cx="140" cy="140" r="36" fill={pal.stroke} />
          <circle cx="140" cy="140" r="14" fill="#FFFFFF" />
        </g>
      );
    }

    // ── OFFWHITE COLLAGE M2 / M3 / M6 PROPS ──
    if (key === "phone_2fa") {
      return (
        <g>
          <rect x="82" y="34" width="116" height="212" rx="22" fill={`url(#${gSide})`} transform="translate(8,8)" />
          <rect x="82" y="34" width="116" height="212" rx="22" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <rect x="94" y="54" width="92" height="162" rx="10" fill="#FFFFFF" />
          <rect x="106" y="102" width="68" height="36" rx="8" fill="#C8202A" />
          <text x="140" y="127" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="900" fontFamily="Menlo, monospace">2FA</text>
          <rect x="114" y="154" width="52" height="10" rx="5" fill="#B5B2B8" />
        </g>
      );
    }

    if (key === "laptop_dot") {
      return (
        <g>
          <rect x="52" y="64" width="176" height="118" rx="12" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <rect x="64" y="76" width="152" height="94" rx="6" fill="#FFFFFF" />
          <polygon points="30,186 250,186 232,208 48,208" fill={pal.side} stroke={pal.stroke} strokeWidth="3" strokeLinejoin="round" />
          <circle cx="140" cy="123" r="18" fill="#C8202A" />
        </g>
      );
    }

    if (key === "browser_bug" || key === "browser_flag" || key === "browser_tabs" || key === "browser_tab") {
      return (
        <g>
          <rect x="40" y="58" width="200" height="162" rx="14" fill={`url(#${gSide})`} transform="translate(8,8)" />
          <rect x="40" y="58" width="200" height="162" rx="14" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <rect x="40" y="58" width="200" height="34" rx="14" fill={pal.side} />
          <circle cx="62" cy="75" r="5" fill="#C8202A" />
          <circle cx="78" cy="75" r="5" fill="#FFFFFF" opacity="0.6" />
          <circle cx="94" cy="75" r="5" fill="#FFFFFF" opacity="0.6" />
          <rect x="54" y="106" width="172" height="98" rx="8" fill="#FFFFFF" />
          {key === "browser_bug" && (
            <g>
              <circle cx="140" cy="155" r="24" fill="#C8202A" />
              <text x="140" y="164" textAnchor="middle" fill="#FFFFFF" fontSize="26" fontWeight="900">!</text>
            </g>
          )}
          {key === "browser_flag" && showRedStamp && (
            <g transform="translate(116,120)">
              <line x1="8" y1="6" x2="8" y2="66" stroke="#141416" strokeWidth="6" strokeLinecap="round" />
              <polygon points="10,8 62,24 10,40" fill="#C8202A" />
            </g>
          )}
          {(key === "browser_tabs" || key === "browser_tab") && (
            <g>
              <rect x="68" y="122" width="144" height="14" rx="5" fill="#D4D2D6" />
              <rect x="68" y="146" width="110" height="14" rx="5" fill="#D4D2D6" />
              <rect x="68" y="170" width="84" height="14" rx="5" fill="#D4D2D6" />
            </g>
          )}
        </g>
      );
    }

    if (key === "dashboard_alert" || key === "spreadsheet_red" || key === "clean_table") {
      const hasRed = key === "dashboard_alert" || key === "spreadsheet_red";
      return (
        <g>
          <rect x="44" y="54" width="192" height="172" rx="14" fill={`url(#${gSide})`} transform="translate(8,8)" />
          <rect x="44" y="54" width="192" height="172" rx="14" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <rect x="58" y="70" width="164" height="140" rx="8" fill="#FFFFFF" />
          {[96, 128, 160, 190].map((y, i) => (
            <g key={y}>
              <line x1="68" y1={y} x2="212" y2={y} stroke="#DCDADF" strokeWidth="2" />
              <rect x="74" y={y - 18} width={i === 1 ? 74 : 52} height="10" rx="4" fill={hasRed && i === 0 ? "#C8202A" : "#8E8B92"} />
              <rect x="166" y={y - 18} width="38" height="10" rx="4" fill={hasRed && i === 2 ? "#C8202A" : "#C5C2C8"} />
            </g>
          ))}
        </g>
      );
    }

    if (key === "coupon_price") {
      return (
        <g>
          <rect x="38" y="84" width="204" height="112" rx="14" fill={`url(#${gSide})`} transform="translate(8,8)" />
          <rect x="38" y="84" width="204" height="112" rx="14" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <line x1="176" y1="88" x2="176" y2="192" stroke={pal.stroke} strokeWidth="3" strokeDasharray="8 8" />
          <text x="106" y="152" textAnchor="middle" fill="#C8202A" fontSize="42" fontWeight="900" fontFamily="Helvetica Neue, sans-serif">$$</text>
          <circle cx="208" cy="140" r="14" fill="#C8202A" />
        </g>
      );
    }

    if (key === "robot_cross" || key === "shield_cross") {
      return (
        <g>
          {key === "robot_cross" ? (
            <g>
              <rect x="66" y="72" width="148" height="132" rx="26" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="4" />
              <line x1="140" y1="36" x2="140" y2="72" stroke={pal.stroke} strokeWidth="6" />
              <circle cx="140" cy="34" r="10" fill={pal.stroke} />
              <circle cx="108" cy="128" r="14" fill={pal.stroke} />
              <circle cx="172" cy="128" r="14" fill={pal.stroke} />
              <rect x="104" y="164" width="72" height="12" rx="6" fill={pal.stroke} />
            </g>
          ) : (
            <path d="M140 34 L224 68 V142 C224 192 184 228 140 246 C96 228 56 192 56 142 V68 Z" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="4" />
          )}
          {showRedStamp && (
            <g>
              <line x1="82" y1="82" x2="198" y2="198" stroke="#C8202A" strokeWidth="16" strokeLinecap="round" />
              <line x1="198" y1="82" x2="82" y2="198" stroke="#C8202A" strokeWidth="16" strokeLinecap="round" />
            </g>
          )}
        </g>
      );
    }

    // ── SPLIT PANEL / COMPARISON PROPS ──
    if (key === "line_graph_dip" || key === "flatline") {
      return (
        <g>
          <rect x="44" y="64" width="192" height="152" rx="14" fill="#FFFFFF" stroke={pal.stroke} strokeWidth="3" />
          {key === "line_graph_dip" ? (
            <path d="M62 112 L110 108 L152 178 L216 168" fill="none" stroke="#C8202A" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <line x1="62" y1="148" x2="218" y2="148" stroke={pal.stroke} strokeWidth="8" strokeLinecap="round" />
          )}
        </g>
      );
    }

    if (key === "thumbnail_tile") {
      return (
        <g>
          <rect x="44" y="72" width="192" height="136" rx="14" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <polygon points="122,114 172,140 122,166" fill="#C8202A" />
        </g>
      );
    }

    if (key === "stopwatch" || key === "stopwatch_red") {
      return (
        <g>
          <rect x="122" y="34" width="36" height="16" rx="5" fill={pal.stroke} />
          <circle cx="140" cy="148" r="82" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="4" />
          <circle cx="140" cy="148" r="64" fill="#FFFFFF" />
          <line x1="140" y1="148" x2="140" y2="104" stroke={pal.stroke} strokeWidth="7" strokeLinecap="round" />
          <line x1="140" y1="148" x2="174" y2="162" stroke={key === "stopwatch_red" ? "#C8202A" : pal.stroke} strokeWidth="6" strokeLinecap="round" />
        </g>
      );
    }

    if (key === "crumpled_paper" || key === "blueprint" || key === "signed_contract" || key === "shrinking_bars" || key === "burning_fuse") {
      if (key === "shrinking_bars") {
        return (
          <g>
            {[0, 1, 2, 3].map((i) => {
              const h = 148 - i * 32;
              return <rect key={i} x={56 + i * 44} y={214 - h} width="30" height={h} rx="6" fill={i === 3 ? pal.stroke : `url(#${gMain})`} stroke={pal.stroke} strokeWidth="2.5" />;
            })}
          </g>
        );
      }
      if (key === "burning_fuse") {
        return (
          <g>
            <circle cx="122" cy="166" r="56" fill={pal.stroke} />
            <path d="M150 118 Q186 72 214 68" fill="none" stroke={pal.mainC} strokeWidth="10" strokeLinecap="round" />
            <circle cx="218" cy="66" r="14" fill="#FFFFFF" stroke={pal.stroke} strokeWidth="3" />
          </g>
        );
      }
      return (
        <g>
          <rect x="64" y="48" width="152" height="184" rx="10" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          <line x1="88" y1="92" x2="192" y2="92" stroke={pal.stroke} strokeWidth="5" opacity="0.6" />
          <line x1="88" y1="126" x2="176" y2="126" stroke={pal.stroke} strokeWidth="5" opacity="0.6" />
          <line x1="88" y1="160" x2="162" y2="160" stroke={pal.stroke} strokeWidth="5" opacity="0.6" />
          {key === "signed_contract" && <path d="M92 198 Q126 176 154 202 T196 190" fill="none" stroke={pal.stroke} strokeWidth="5" strokeLinecap="round" />}
        </g>
      );
    }

    if (key === "terminal_strike" || key === "founder_desk" || key === "old_logo" || key === "new_logo_crosshair") {
      return (
        <g>
          <rect x="44" y="58" width="192" height="162" rx="16" fill={key === "terminal_strike" ? "#1B1C20" : `url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
          {key === "terminal_strike" ? (
            <g>
              <text x="72" y="138" fill="#FFFFFF" fontSize="34" fontWeight="800" fontFamily="Menlo, monospace">&gt;_</text>
              <line x1="62" y1="184" x2="218" y2="92" stroke="#C8202A" strokeWidth="10" strokeLinecap="round" />
            </g>
          ) : key === "new_logo_crosshair" ? (
            <g>
              <circle cx="140" cy="139" r="46" fill="none" stroke="#C8202A" strokeWidth="5" />
              <line x1="140" y1="78" x2="140" y2="200" stroke="#C8202A" strokeWidth="4" />
              <line x1="78" y1="139" x2="202" y2="139" stroke="#C8202A" strokeWidth="4" />
            </g>
          ) : (
            <circle cx="140" cy="139" r="42" fill="#FFFFFF" stroke={pal.stroke} strokeWidth="4" />
          )}
        </g>
      );
    }

    // ── DARK GLASS UI CARDS (Reel_Kinetic_Cream_Black:M7) ──
    if (key === "profile_card" || key === "power_toggle" || key === "broken_tiles" || key === "dual_dashboard" || key === "doc_vs_table") {
      return (
        <g>
          <rect x="24" y="42" width="232" height="196" rx="22" fill="#1C1C1E" stroke="rgba(255,255,255,0.16)" strokeWidth="2.5" />
          {key === "profile_card" && (
            <g>
              <circle cx="84" cy="108" r="28" fill="#2C2C30" stroke="#FF0708" strokeWidth="3" />
              <circle cx="84" cy="100" r="10" fill="#FFFFFF" />
              <path d="M64 128 C68 114 100 114 104 128" fill="#FFFFFF" />
              <rect x="128" y="88" width="102" height="14" rx="7" fill="#FFFFFF" />
              <rect x="128" y="114" width="76" height="10" rx="5" fill="#8E8E93" />
              <rect x="56" y="168" width="168" height="36" rx="10" fill="#FF0708" />
              <text x="140" y="192" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="Helvetica Neue, sans-serif">CREATOR STUDIO</text>
            </g>
          )}
          {key === "power_toggle" && (
            <g>
              <rect x="64" y="102" width="152" height="76" rx="38" fill="#FF0708" />
              <circle cx="178" cy="140" r="28" fill="#FFFFFF" />
              <text x="108" y="148" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="Helvetica Neue, sans-serif">ON</text>
            </g>
          )}
          {key === "broken_tiles" && (
            <g>
              <rect x="46" y="68" width="84" height="62" rx="10" fill="#2C2C30" stroke="#FF0708" strokeWidth="2.5" />
              <rect x="150" y="68" width="84" height="62" rx="10" fill="#2C2C30" stroke="#48484A" strokeWidth="2" />
              <rect x="46" y="148" width="84" height="62" rx="10" fill="#2C2C30" stroke="#48484A" strokeWidth="2" />
              <rect x="150" y="148" width="84" height="62" rx="10" fill="#2C2C30" stroke="#FF0708" strokeWidth="2.5" />
              <path d="M76 86 L100 112 M100 86 L76 112" stroke="#FF0708" strokeWidth="5" strokeLinecap="round" />
              <path d="M180 166 L204 192 M204 166 L180 192" stroke="#FF0708" strokeWidth="5" strokeLinecap="round" />
            </g>
          )}
          {key === "dual_dashboard" && (
            <g>
              <rect x="42" y="68" width="90" height="144" rx="12" fill="#26262A" />
              <rect x="148" y="68" width="90" height="144" rx="12" fill="#26262A" stroke="#FF0708" strokeWidth="2.5" />
              <rect x="56" y="92" width="62" height="12" rx="6" fill="#FFFFFF" opacity="0.7" />
              <rect x="56" y="118" width="46" height="12" rx="6" fill="#8E8E93" />
              <rect x="162" y="92" width="62" height="12" rx="6" fill="#FF0708" />
              <rect x="162" y="118" width="56" height="12" rx="6" fill="#FFFFFF" />
              <rect x="162" y="144" width="42" height="12" rx="6" fill="#FFFFFF" opacity="0.6" />
            </g>
          )}
          {key === "doc_vs_table" && (
            <g>
              <rect x="42" y="70" width="88" height="138" rx="10" fill="#26262A" />
              <rect x="56" y="92" width="60" height="8" rx="4" fill="#8E8E93" />
              <rect x="56" y="112" width="52" height="8" rx="4" fill="#8E8E93" />
              <rect x="56" y="132" width="60" height="8" rx="4" fill="#8E8E93" />
              <rect x="150" y="70" width="88" height="138" rx="10" fill="#26262A" stroke="#FF0708" strokeWidth="2.5" />
              {[94, 122, 150, 178].map((y) => (
                <g key={y}>
                  <rect x="162" y={y} width="26" height="14" rx="3" fill="#FF0708" opacity="0.85" />
                  <rect x="196" y={y} width="30" height="14" rx="3" fill="#FFFFFF" opacity="0.8" />
                </g>
              ))}
            </g>
          )}
        </g>
      );
    }

    // Fallback sleek geometric emblem
    return (
      <g>
        <rect x="64" y="64" width="152" height="152" rx="32" fill={`url(#${gSide})`} transform="translate(8,8)" />
        <rect x="64" y="64" width="152" height="152" rx="32" fill={`url(#${gMain})`} stroke={pal.stroke} strokeWidth="3" />
        <circle cx="140" cy="140" r="38" fill={`url(#${gGlass})`} stroke={pal.stroke} strokeWidth="3" />
      </g>
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 280 280"
      style={{
        overflow: "visible",
        filter: `drop-shadow(0px 14px 26px ${pal.shadow})`,
      }}
    >
      <defs>
        <linearGradient id={gMain} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={pal.mainA} />
          <stop offset="55%" stopColor={pal.mainB} />
          <stop offset="100%" stopColor={pal.mainC} />
        </linearGradient>
        <linearGradient id={gSide} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={pal.side} />
          <stop offset="100%" stopColor={pal.stroke} />
        </linearGradient>
        <linearGradient id={gGlass} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={pal.glassA} />
          <stop offset="100%" stopColor={pal.glassB} />
        </linearGradient>
        <linearGradient id={gRed} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF3B30" />
          <stop offset="100%" stopColor="#C8202A" />
        </linearGradient>
      </defs>
      {renderShape()}
    </svg>
  );
};

// Flat 2D icon glyphs for Light_Flat_Kinetic:M5 and Reel_Kinetic_Cream_Black:M5
export const FlatGlyph = ({ name = "", color = "#FFFFFF", size = 36 }) => {
  const n = String(name || "").toLowerCase();
  const common = { fill: "none", stroke: color, strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" };
  let path = <circle cx="12" cy="12" r="7" {...common} />;

  if (n.includes("graph") || n.includes("chart") || n.includes("trend")) {
    path = <path d="M4 18 L9 12 L13 15 L20 7 M16 7 H20 V11" {...common} />;
  } else if (n.includes("thumb") || n.includes("video") || n.includes("film")) {
    path = (
      <g {...common}>
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <polygon points="10,9 16,12 10,15" fill={color} stroke="none" />
      </g>
    );
  } else if (n.includes("slider") || n.includes("tune") || n.includes("gear")) {
    path = (
      <g {...common}>
        <line x1="4" y1="7" x2="20" y2="7" />
        <circle cx="9" cy="7" r="2" fill={color} />
        <line x1="4" y1="12" x2="20" y2="12" />
        <circle cx="15" cy="12" r="2" fill={color} />
        <line x1="4" y1="17" x2="20" y2="17" />
        <circle cx="11" cy="17" r="2" fill={color} />
      </g>
    );
  } else if (n.includes("export") || n.includes("arrow") || n.includes("send")) {
    path = <path d="M5 12 H19 M13 6 L19 12 L13 18" {...common} />;
  } else if (n.includes("lock") || n.includes("shield") || n.includes("bank")) {
    path = (
      <g {...common}>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11 V8 A4 4 0 0 1 16 8 V11" />
      </g>
    );
  } else if (n.includes("check") || n.includes("tick")) {
    path = <path d="M5 13 L10 18 L19 7" {...common} />;
  } else if (n.includes("palette") || n.includes("spark") || n.includes("star")) {
    path = <path d="M12 3 L14.5 9.5 L21 12 L14.5 14.5 L12 21 L9.5 14.5 L3 12 L9.5 9.5 Z" fill={color} stroke="none" />;
  } else if (n.includes("doc") || n.includes("file") || n.includes("sheet") || n.includes("table")) {
    path = (
      <g {...common}>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <line x1="8" y1="9" x2="16" y2="9" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="13" y2="17" />
      </g>
    );
  } else if (n.includes("clock") || n.includes("time")) {
    path = (
      <g {...common}>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8 V12 L15 14" />
      </g>
    );
  } else if (n.includes("user") || n.includes("people") || n.includes("team")) {
    path = (
      <g {...common}>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20 C5 16 8 14 12 14 C16 14 19 16 19 20" />
      </g>
    );
  } else if (n.includes("code") || n.includes("terminal")) {
    path = <path d="M8 8 L4 12 L8 16 M16 8 L20 12 L16 16 M13 6 L11 18" {...common} />;
  } else if (n.includes("globe") || n.includes("web") || n.includes("browser")) {
    path = (
      <g {...common}>
        <circle cx="12" cy="12" r="8" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <ellipse cx="12" cy="12" rx="3.5" ry="8" />
      </g>
    );
  } else if (n.includes("mail") || n.includes("inbox")) {
    path = (
      <g {...common}>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <path d="M4 7 L12 13 L20 7" />
      </g>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {path}
    </svg>
  );
};

// Dedicated hero illustrations for specific variants
export const HalftoneSuitedFigure = ({ size = 320 }) => (
  <svg width={size} height={size} viewBox="0 0 280 280" style={{ overflow: "visible" }}>
    <defs>
      <radialGradient id="headGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="65%" stopColor="#F2F2F2" />
        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
      </radialGradient>
    </defs>
    {/* Glowing white circle head */}
    <circle cx="140" cy="78" r="56" fill="url(#headGlow)" opacity="0.32" />
    <circle cx="140" cy="78" r="38" fill="#FFFFFF" />
    {/* Halftone suited shoulders */}
    <path d="M48 258 C54 176 92 142 140 142 C188 142 226 176 232 258 Z" fill="#1E1E22" stroke="#3A3A40" strokeWidth="3" />
    {/* Lapels & tie */}
    <polygon points="116,144 140,196 164,144" fill="#FFFFFF" />
    <polygon points="134,152 146,152 150,212 140,226 130,212" fill="#FF0708" />
  </svg>
);

export const CashBriefcase = ({ size = 320, bloom = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 320 260" style={{ overflow: "visible" }}>
    <defs>
      <radialGradient id="caseBloom" cx="50%" cy="48%" r="55%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85 * bloom} />
        <stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.35 * bloom} />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </radialGradient>
    </defs>
    <ellipse cx="160" cy="128" rx="138" ry="86" fill="url(#caseBloom)" />
    {/* Open upper lid */}
    <polygon points="58,52 262,52 246,126 74,126" fill="#232327" stroke="#52525A" strokeWidth="3" strokeLinejoin="round" />
    {/* Handle */}
    <path d="M126 52 V34 H194 V52" fill="none" stroke="#6E6E78" strokeWidth="8" strokeLinejoin="round" />
    {/* Cash stacks glowing inside */}
    {[86, 134, 182].map((x) => (
      <g key={x}>
        <rect x={x} y="102" width="44" height="30" rx="4" fill="#D4F0C8" stroke="#2D6A3E" strokeWidth="2" />
        <rect x={x + 14} y="102" width="16" height="30" fill="#FF0708" opacity="0.85" />
      </g>
    ))}
    {/* Lower case body */}
    <rect x="52" y="126" width="216" height="96" rx="14" fill="#18181B" stroke="#52525A" strokeWidth="3" />
    <rect x="92" y="122" width="24" height="12" rx="3" fill="#B4B4BC" />
    <rect x="204" y="122" width="24" height="12" rx="3" fill="#B4B4BC" />
  </svg>
);

export const TapedKeyboard = ({ size = 460 }) => (
  <svg width={size} height={size * 0.48} viewBox="0 0 480 230" style={{ overflow: "visible", filter: "drop-shadow(0 16px 26px rgba(0,0,0,0.16))" }}>
    <g transform="rotate(-5 240 115)">
      <rect x="34" y="42" width="412" height="148" rx="18" fill="#1E1E20" stroke="#111111" strokeWidth="3" />
      {/* Key rows */}
      {[0, 1, 2].map((row) =>
        Array.from({ length: 10 }).map((_, col) => (
          <rect
            key={`${row}_${col}`}
            x={56 + col * 37 + (row === 1 ? 8 : 0)}
            y={60 + row * 34}
            width="30"
            height="26"
            rx="5"
            fill={row === 1 && col === 4 ? "#E73C3A" : "#34343A"}
            stroke="#505058"
            strokeWidth="1.5"
          />
        ))
      )}
      <rect x="132" y="158" width="216" height="20" rx="5" fill="#34343A" />
      {/* Tan masking tape strips across keys */}
      <rect x="16" y="74" width="128" height="32" rx="3" fill="#C9A66B" opacity="0.92" transform="rotate(-14 80 90)" />
      <rect x="318" y="114" width="144" height="32" rx="3" fill="#C9A66B" opacity="0.92" transform="rotate(11 390 130)" />
    </g>
  </svg>
);

export const BrassKeyArt = ({ size = 210 }) => (
  <svg width={size} height={size} viewBox="0 0 240 240" style={{ overflow: "visible", filter: "drop-shadow(0 12px 22px rgba(0,0,0,0.22))" }}>
    <defs>
      <linearGradient id="brassKeyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FCE0A2" />
        <stop offset="45%" stopColor="#E49C30" />
        <stop offset="100%" stopColor="#9A6112" />
      </linearGradient>
    </defs>
    <g transform="rotate(-35 120 120)">
      <circle cx="74" cy="120" r="42" fill="url(#brassKeyGrad)" stroke="#754708" strokeWidth="4" />
      <circle cx="74" cy="120" r="16" fill="#D8D8D8" stroke="#754708" strokeWidth="3" />
      <rect x="110" y="108" width="98" height="24" rx="8" fill="url(#brassKeyGrad)" stroke="#754708" strokeWidth="4" />
      <rect x="162" y="132" width="16" height="24" rx="4" fill="url(#brassKeyGrad)" stroke="#754708" strokeWidth="3" />
      <rect x="188" y="132" width="14" height="18" rx="4" fill="url(#brassKeyGrad)" stroke="#754708" strokeWidth="3" />
    </g>
  </svg>
);

export const ArcheryTargetArt = ({ size = 290, arrowProgress = 1 }) => {
  const arrowX = 240 - arrowProgress * 126;
  const arrowY = 38 + arrowProgress * 92;
  return (
    <svg width={size} height={size} viewBox="0 0 280 280" style={{ overflow: "visible", filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.2))" }}>
      <g transform="rotate(-8 130 140)">
        <ellipse cx="130" cy="144" rx="92" ry="96" fill="#9C2424" stroke="#6E1616" strokeWidth="4" />
        <ellipse cx="130" cy="144" rx="70" ry="74" fill="#FFFFFF" />
        <ellipse cx="130" cy="144" rx="48" ry="51" fill="#9C2424" />
        <ellipse cx="130" cy="144" rx="26" ry="28" fill="#FFFFFF" />
        <ellipse cx="130" cy="144" rx="12" ry="13" fill="#9C2424" />
      </g>
      {/* Arrow */}
      <g transform={`translate(${arrowX - 114}, ${arrowY - 130})`} opacity={arrowProgress > 0.02 ? 1 : 0}>
        <line x1="130" y1="142" x2="232" y2="68" stroke="#222222" strokeWidth="7" strokeLinecap="round" />
        <polygon points="122,148 144,142 134,128" fill="#111111" />
        <polygon points="214,82 238,50 246,72" fill="#24546C" />
        <polygon points="214,82 246,72 236,92" fill="#9C2424" />
      </g>
    </svg>
  );
};
