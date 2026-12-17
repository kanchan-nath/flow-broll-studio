#!/usr/bin/env bash
set -euo pipefail
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
ROOT="/Users/kanchannath/Coding/flow-broll-studio/template"
OUT="/Users/kanchannath/Coding/flow-broll-studio/batch_output/Timeline_1_SilenceCut__7_"
mkdir -p "$OUT"
cd "$ROOT"

npx remotion render src/index.jsx Batch7-01 "$OUT/01_100_applications.mp4" --log=error
echo "DONE 01"
npx remotion render src/index.jsx Batch7-02 "$OUT/02_95_ignored.mp4" --log=error
echo "DONE 02"
npx remotion render src/index.jsx Batch7-03 "$OUT/03_assignment_done.mp4" --log=error
echo "DONE 03"
npx remotion render src/index.jsx Batch7-04 "$OUT/04_still_ghosted.mp4" --log=error
echo "DONE 04"
npx remotion render src/index.jsx Batch7-05 "$OUT/05_stop_platforms.mp4" --log=error
echo "DONE 05"
npx remotion render src/index.jsx Batch7-06 "$OUT/06_linkedin_cold_dms.mp4" --log=error
echo "DONE 06"
npx remotion render src/index.jsx Batch7-07 "$OUT/07_recruiter_naukri.mp4" --log=error
echo "DONE 07"
npx remotion render src/index.jsx Batch7-08 "$OUT/08_unstop_indeed_email.mp4" --log=error
echo "DONE 08"
npx remotion render src/index.jsx Batch7-09 "$OUT/09_get_shortlisted.mp4" --log=error
echo "DONE 09"
npx remotion render src/index.jsx Batch7-10 "$OUT/10_dm_template_replies.mp4" --log=error
echo "DONE 10"
ls -lh "$OUT"
