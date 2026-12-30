import json, re, os

CLIPS = [
    (1, "01_before_models.mp4", 3, "Editorial_Kinetic_Grid:M1", "Before You Pick Models"),
    (2, "02_why_this_ui.mp4", 3, "Reel_Kinetic_Cream_Black:M2", "Why This UI?"),
    (3, "03_2027_updates.mp4", 3, "Light_Flat_Kinetic:M1", "2027 Updates, No Confusion"),
    (4, "04_one_browser.mp4", 3, "Gray_Collage:focus_pull", "Start In Chrome"),
    (5, "05_first_result.mp4", 3, "Offwhite_Collage:list_1", "Click Result #1"),
    (6, "06_official_page.mp4", 3, "Mono_Paper_Explainer:whip", "Official Page Only"),
    (7, "07_pick_your_os.mp4", 3, "Reel_Kinetic_Cream_Black:M5", "Mac / Windows / Linux"),
    (8, "08_download_time.mp4", 3, "Editorial_Kinetic_Grid:M3", "Match Your OS"),
    (9, "09_mac_setup.mp4", 3, "Light_Flat_Kinetic:M6", "My Setup: macOS"),
    (10, "10_many_plans.mp4", 3, "Editorial_Kinetic_Grid:M4", "Pick Your Plan"),
    (11, "11_free_limits.mp4", 4, "Reel_Kinetic_Cream_Black:M5", "Free = Limited"),
    (12, "12_shared_pool.mp4", 4, "Mono_Paper_Explainer:flow", "One Shared Usage Pool"),
    (13, "13_four_x.mp4", 4, "Editorial_Kinetic_Grid:M2", "$30: 4x Plus Usage"),
    (14, "14_free_path.mp4", 3, "Light_Flat_Kinetic:M7", "Stay Free"),
    (15, "15_ui_architecture.mp4", 4, "Gray_Collage:blueprint", "The UI Architecture"),
    (16, "16_free_model.mp4", 3, "Reel_Kinetic_Cream_Black:M2", "Which Model Is Free?"),
    (17, "17_rebrand.mp4", 4, "Offwhite_Collage:compare", "Cursor Is Now Grok Build"),
    (18, "18_not_free.mp4", 3, "Light_Flat_Kinetic:M7", "Automations: Paid"),
    (19, "19_plugin_hub.mp4", 4, "Mono_Paper_Explainer:stack", "Plug In Your Tools"),
    (20, "20_dev_toolkit.mp4", 4, "Editorial_Kinetic_Grid:M3", "Developer Tools Built In"),
    (21, "21_custom_look.mp4", 3, "Gray_Collage:focus_pull", "Make It Yours"),
    (22, "22_pick_theme.mp4", 3, "Offwhite_Collage:compare", "Pick Your Theme"),
    (23, "23_token_waste.mp4", 4, "Reel_Kinetic_Cream_Black:M3", "Detail Costs Tokens"),
    (24, "24_no_cutoff.mp4", 3, "Light_Flat_Kinetic:M8", "No Cut-Off Code"),
    (25, "25_zero_used.mp4", 4, "Editorial_Kinetic_Grid:M2", "0% Used"),
    (26, "26_own_key.mp4", 4, "Mono_Paper_Explainer:key", "Bring Your API Key"),
    (27, "27_ruins_requests.mp4", 5, "Reel_Kinetic_Cream_Black:M2", "What Ruins Free Requests"),
    (28, "28_hybrid.mp4", 5, "Editorial_Kinetic_Grid:M3", "Plan First, Code Second"),
    (29, "29_free_model_only.mp4", 3, "Reel_Kinetic_Cream_Black:M7", "Free Tier Model Only"),
    (30, "30_voice_prompt.mp4", 4, "Gray_Collage:focus_pull", "Speak Your Prompt"),
    (31, "31_roadmap.mp4", 4, "Mono_Paper_Explainer:flow", "Architecture + Roadmap"),
    (32, "32_no_guessing.mp4", 4, "Offwhite_Collage:list_1", "No Assumptions"),
    (33, "33_use_skills.mp4", 4, "Light_Flat_Kinetic:M5", "Skills From GitHub"),
    (34, "34_hit_send.mp4", 3, "Editorial_Kinetic_Grid:M6", "Send The Planning Prompt"),
    (35, "35_save_limit.mp4", 4, "Gray_Collage:focus_pull", "Stay Under The Limit"),
    (36, "36_skill_hunt.mp4", 3, "Mono_Paper_Explainer:stack", "Agent Finds Skills"),
    (37, "37_two_files.mp4", 5, "Reel_Kinetic_Cream_Black:M5", "plan.md + skills.json"),
    (38, "38_five_questions.mp4", 4, "Light_Flat_Kinetic:M4", "5 Questions First"),
    (39, "39_atelier_pick.mp4", 3, "Mono_Paper_Explainer:whip", "Topic: Atelier"),
    (40, "40_stack_choice.mp4", 4, "Gray_Collage:fork", "R3F vs Three.js"),
    (41, "41_answers_locked.mp4", 4, "Offwhite_Collage:compare", "Recommendations Accepted"),
    (42, "42_final_stack.mp4", 4, "Mono_Paper_Explainer:whip", "Vite + React + R3F"),
    (43, "43_five_skills.mp4", 5, "Editorial_Kinetic_Grid:M4", "5 Skills Installed"),
    (44, "44_still_ask.mp4", 3, "Offwhite_Collage:mistake", "Unsure? Ask First."),
    (45, "45_twenty_one.mp4", 4, "Reel_Kinetic_Cream_Black:M7", "21% Gone On Planning"),
    (46, "46_beginner_mistake.mp4", 4, "Offwhite_Collage:mistake", "Same Chat = Mistake"),
    (47, "47_burn_quota.mp4", 4, "Light_Flat_Kinetic:M1", "Old Chat Burns Quota"),
    (48, "48_new_session.mp4", 5, "Editorial_Kinetic_Grid:M5", "Don't Continue. Start Fresh."),
    (49, "49_tag_only.mp4", 4, "Mono_Paper_Explainer:flow", "Tag Plan + Roadmap Only"),
    (50, "50_fifty_four.mp4", 4, "Editorial_Kinetic_Grid:M2", "54% Used"),
    (51, "51_the_reveal.mp4", 3, "Reel_Kinetic_Cream_Black:M6", "The Cursor Build"),
    (52, "52_works_so_far.mp4", 3, "Light_Flat_Kinetic:M6", "Controls Respond"),
    (53, "53_materials.mp4", 3, "Editorial_Kinetic_Grid:M4", "Materials Change Live"),
    (54, "54_reset_bug.mp4", 3, "Offwhite_Collage:mistake", "Bug: Reset View"),
    (55, "55_mobile_fail.mp4", 4, "Reel_Kinetic_Cream_Black:M3", "Mobile Layout Breaks"),
    (56, "56_seven_ten.mp4", 4, "Light_Flat_Kinetic:M4", "Cursor: 7/10"),
    (57, "57_same_plan.mp4", 4, "Gray_Collage:fork", "Same Plan, New Agent"),
    (58, "58_anti_controls.mp4", 3, "Mono_Paper_Explainer:whip", "Antigravity Build Test"),
    (59, "59_on_off.mp4", 4, "Editorial_Kinetic_Grid:M5", "On/Off: Added"),
    (60, "60_five_lamps.mp4", 3, "Mono_Paper_Explainer:stack", "Five Lamps Generated"),
    (61, "61_medium_thinking.mp4", 4, "Reel_Kinetic_Cream_Black:M7", "Free Model, Medium Thinking"),
    (62, "62_zoom_test.mp4", 3, "Mono_Paper_Explainer:zoom", "Drag To Orbit"),
    (63, "63_nine_ten.mp4", 5, "Editorial_Kinetic_Grid:M6", "Antigravity: 9/10"),
    (64, "64_code_github.mp4", 3, "Light_Flat_Kinetic:M6", "Code On GitHub"),
    (65, "65_contribute.mp4", 4, "Offwhite_Collage:list_1", "Top Contributor Featured"),
]

VARIANT_MAP = {
    "Gray_Collage": {"focus_pull": "M1", "fork": "M6", "blueprint": "M2"},
    "Offwhite_Collage": {"list_1": "M1", "compare": "M3", "mistake": "M5"},
    "Mono_Paper_Explainer": {"whip": "M3", "flow": "M2", "stack": "M5", "key": "M1", "zoom": "M4"},
}

STYLE_FPS = {
    "Reel_Kinetic_Cream_Black": 30,
    "Editorial_Kinetic_Grid": 30,
    "Gray_Collage": 30,
    "Light_Flat_Kinetic": 30,
    "Mono_Paper_Explainer": 30,
    "Offwhite_Collage": 30,
}

STYLE_BPM = {
    "Reel_Kinetic_Cream_Black": 120,
    "Editorial_Kinetic_Grid": 114,
    "Gray_Collage": 99,
    "Light_Flat_Kinetic": 71,
    "Mono_Paper_Explainer": 94,
    "Offwhite_Collage": 110,
}

def extract_accent(headline):
    if headline == "Why This UI?": return "UI"
    nums = re.findall(r'(?:\$\d+|\d+[%x/]?\d*|#\d+)', headline)
    if nums: return nums[0]
    words = [w.strip(".,?!:;") for w in headline.split() if len(w.strip(".,?!:;")) > 2]
    return words[-1] if words else headline

def extract_stat(headline):
    m = re.search(r'(\$\d+|\d+%|\d+/10|\d+x|#\d+|\b\d+\b)', headline)
    return m.group(1) if m else ""

def pick_chips(headline):
    hl = headline.lower()
    if "plan" in hl and "pick" in hl: return ["Free", "$8 / mo", "$30 / mo"]
    if "shared" in hl: return ["Chat", "Grok Build", "API Pool"]
    if "plugin" in hl or "plug in" in hl: return ["Notion", "Google Drive", "Supabase"]
    if "roadmap" in hl: return ["Architecture", "Roadmap", "Skills"]
    if "5 skills" in hl: return ["Animation", "Apple UI", "R3F"]
    if "skill" in hl: return ["GitHub", "Skills", "Folder"]
    if "tag plan" in hl: return ["plan.md", "Roadmap", "Fresh Chat"]
    if "mac" in hl and "windows" in hl: return ["macOS", "Windows", "Linux"]
    if "free = limited" in hl: return ["Limited Chat", "Limited Build", "No Follow"]
    if "same chat" in hl: return ["Same Chat", "Fresh Chat"]
    if "unsure" in hl: return ["Guessing", "Ask First"]
    if "bug: reset" in hl: return ["Reset Stuck", "Needs Fix"]
    if "five lamps" in hl: return ["Vela", "Arca", "Sconce", "Halo"]
    if "controls respond" in hl: return ["Tilt", "Wick", "Lantern", "Moth"]
    if "materials" in hl: return ["Smoke", "Steel", "Iridescent"]
    if "my setup" in hl: return ["macOS", "183 MB"]
    if "code on github" in hl: return ["Fork Repo", "Customize"]
    return []

def pick_icons(headline):
    hl = headline.lower()
    if "mac / windows" in hl: return ["laptop", "sliders", "check"]
    if "free = limited" in hl: return ["chat-bubble", "lock", "gauge"]
    if "plan.md" in hl: return ["document", "sliders", "check"]
    if "skills from github" in hl: return ["code", "download", "check"]
    return ["check", "sliders", "export"]

def pick_prop_key(headline, style, variant):
    hl = headline.lower()
    if style == "Mono_Paper_Explainer" and variant == "M3":
        if "official" in hl: return "Search|Official"
        if "atelier" in hl: return "Options|Atelier"
        if "vite" in hl: return "Plan|Vite + R3F"
        if "antigravity" in hl: return "Cursor|Antigravity"
        return "Before|After"
    if style == "Gray_Collage" and variant == "M6":
        if "r3f" in hl: return "Three.js|R3F"
        if "same plan" in hl: return "Cursor|Antigravity"
        return "Option A|Option B"
    if style == "Offwhite_Collage" and variant == "M3":
        if "grok" in hl: return "browser_tab|rocket"
        if "theme" in hl: return "sun|moon"
        if "recommendations" in hl: return "clipboard|check"
        return "browser_tab|clean_table"
    if style == "Reel_Kinetic_Cream_Black" and variant == "M3":
        if "token" in hl: return "🔥"
        if "mobile" in hl: return "📱"
        return "⚡"
    if "voice" in hl or "speak" in hl: return "microphone"
    if "browser" in hl or "chrome" in hl: return "browser_tab"
    if "api key" in hl or "key" in hl: return "key_padlock"
    if "limit" in hl: return "battery"
    if "tool" in hl or "dev" in hl: return "sliders"
    if "theme" in hl or "look" in hl: return "palette"
    if "plan" in hl: return "clipboard"
    if "download" in hl or "os" in hl: return "laptop_dot"
    if "21%" in hl: return "battery"
    if "model" in hl: return "profile_card"
    return "clipboard"

specs = []
for cid, fname, dur, raw_style, headline in CLIPS:
    style_family, raw_var = raw_style.split(":", 1)
    variant = VARIANT_MAP.get(style_family, {}).get(raw_var, raw_var)
    stat = extract_stat(headline)
    if style_family == "Offwhite_Collage" and variant == "M1" and not stat:
        stat = "#1"
    if style_family == "Mono_Paper_Explainer" and variant == "M4" and not stat:
        stat = "360°"
    specs.append({
        "timeline": "Timeline_1_fixed",
        "id": cid,
        "filename": fname,
        "duration": dur,
        "fps": STYLE_FPS[style_family],
        "style": style_family,
        "variant": variant,
        "bgMode": "black" if (style_family == "Reel_Kinetic_Cream_Black" and variant in ("M2", "M4", "M7")) else ("pink_iris_cream" if (style_family == "Reel_Kinetic_Cream_Black" and variant == "M6") else "default"),
        "headline": headline,
        "accentWord": extract_accent(headline),
        "chips": pick_chips(headline),
        "stat": stat,
        "wordmark": "Cursor Build" if (style_family == "Reel_Kinetic_Cream_Black" and variant == "M6") else "",
        "icons": pick_icons(headline) if (style_family in ("Reel_Kinetic_Cream_Black", "Light_Flat_Kinetic") and variant == "M5") else [],
        "emojiName": "",
        "popSec": round(dur * 0.45, 2),
        "bpm": STYLE_BPM[style_family],
        "propKey": pick_prop_key(headline, style_family, variant),
    })

out_path = "/Users/kanchannath/Coding/flow-broll-studio/template/src/remaining/timeline_1_fixed_specs.json"
with open(out_path, "w") as f:
    json.dump(specs, f, indent=2)
print(f"Wrote {len(specs)} specs to {out_path}")
