#!/usr/bin/env bash
# Creates starter issues on your GitHub repo. Run once, after pushing:
#   bash scripts/create-good-first-issues.sh
# Requires the GitHub CLI (gh), logged in, with this folder's origin pointing to your repo.
set -euo pipefail

gh label create "good first issue" --color 7057ff --description "Good for newcomers" 2>/dev/null || true
gh label create "help wanted" --color 008672 --description "Extra attention is needed" 2>/dev/null || true
gh label create "enhancement" --color a2eeef --description "New feature or request" 2>/dev/null || true

issue() { gh issue create --title "$1" --label "$2" --body "$3"; }

issue "Keyboard shortcut to hide/show the banner" "good first issue,enhancement" \
"Add a \`commands\` entry in \`manifest.json\` (e.g. Alt+Shift+B) that toggles the banner on the current tab.

**Hints**
- Add \`commands\` to the manifest and a small service worker that listens to \`chrome.commands.onCommand\`.
- Send a message to the content script, which toggles the \`dismissed\` state in \`content.js\`.

**Done when:** pressing the shortcut hides the banner, pressing it again shows it."

issue "Preset pack: AWS, GCP, Vercel, Supabase, Stripe" "good first issue,enhancement" \
"Add a 'Load preset pack' button on the Options page that appends common rules, for example:
- \`dashboard.stripe.com/test/*\` → TEST (orange), above \`dashboard.stripe.com\` → LIVE (red)
- \`console.aws.amazon.com\` → AWS (red)
- \`*.vercel.app\` → PREVIEW (blue)

**Hints:** add the presets to \`shared.js\` next to \`PRESETS\`, and render a button in \`options.js\`.
**Done when:** clicking the button adds the rules without duplicating existing ones."

issue "i18n: English UI + Bahasa Indonesia" "good first issue,help wanted" \
"The UI strings are currently in Bahasa Indonesia only. Move them to \`_locales/en/messages.json\` and \`_locales/id/messages.json\` and use \`chrome.i18n.getMessage\`.

**Done when:** Chrome with an English locale shows English, and an Indonesian locale shows Bahasa Indonesia. Other languages (ms, vi, ...) are welcome as follow-ups."

issue "Firefox support" "help wanted,enhancement" \
"Make the extension loadable in Firefox (MV3).

**Hints**
- Add \`browser_specific_settings.gecko.id\` to the manifest.
- Check that \`chrome.storage.sync\` and the popup work in Firefox.
- Extend \`scripts/build.sh\` to also produce a Firefox zip.

**Done when:** it loads through \`about:debugging\` and the banner shows on a matching site."

issue "Show the badge color on the toolbar icon" "good first issue,enhancement" \
"When the current tab matches a rule, set the action badge (\`chrome.action.setBadgeText\` / \`setBadgeBackgroundColor\`) to a short label such as PRD, STG or DEV, using the rule's color.

**Done when:** switching between tabs updates the toolbar badge correctly."

issue "Duplicate rule button on the Options page" "good first issue" \
"Add a ⧉ button next to ↑ ↓ ✕ in each row of \`options.js\` that copies the rule just below the original, with a new id.

**Done when:** the copy is created, saved, and its pattern field is focused."

issue "'Confirm before submit' guard on production" "enhancement,help wanted" \
"An optional per-rule setting: when enabled, submitting a form with a \`DELETE\`-like action, or a button whose text contains delete/hapus/remove, asks for confirmation first.

This needs some design discussion first, so please comment with your approach before starting."

echo "Done. Open: $(gh repo view --json url -q .url)/labels/good%20first%20issue"
