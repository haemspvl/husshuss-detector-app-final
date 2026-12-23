HussHuss Detector

Spot fake teammate excuses and see who is actually hustling vs. LARPing in your group project.

4D Pocket // Gadget #404 — A lightweight, zero-dependency browser app built for college group projects, experiential learning (EL), and hackathons.

Key Features
1. 3-Mode LARP & Excuse Scanner

Pick a teammate from the dropdown (with inline Rename support persisted in localStorage) and scan them across three modes:

Sweat & Micro-Expression Radar — Dial in standup observations with sliders for Forehead Sweat Drops (0–100%), Nervous Eye-Darting (0–10), and Cam-Off Excuse Count (0–10).
Group Chat Fallacy Decoder — Paste a WhatsApp, Discord, or Slack update to run keyword heuristics that flag classic excuses (e.g., Phantom Commit Fallacy, Analysis Paralysis Shield, Productivity Theater, Perpetual "Almost Done" Loop, Appeal to Vibes, Hardware Scapegoat, and Copy-Paste Gamble) while rewarding real receipts (PRs, commits, deployments, tests, screenshots). Includes a Load Classic LARP Excuse button that cycles through 8 preset student excuses.
Digital Footprint Audit — Use +/− steppers to audit Deep Research Tabs Open, Blind Copy-Paste AI Prompts, Real-Thinking AI Prompts, and Verified Git Commits Pushed (0–99 each).
2. LARP-O-Meter with Diplomatic Auto-Reply

Running a scan triggers a 1-second animated progress bar, a ringing header bell emblem, sound-effect text pops, and an animated SVG semicircle LARP-O-Meter (0–100%):

LARP Score	Verdict
0–30%	Certified Dorayaki Hustler
31–65%	Sus LARPing Detected
66–100%	Gian-Level Bluff Alert!

Each result lists up to 3 detected red flags or verified hustle signals and generates a tailored, friendly Cute Diplomatic Reply based on the teammate's name, scan mode, and verdict tier—with one-click clipboard copy (and fallback support).

3. Live Team Hustle Leaderboard

Tracks and auto-ranks 4 teammates in real time using a Net Hustle Score (0–100):

text
Base (25)
  + Research Tabs        (+2.5 each, capped at +20)
  + Productive AI Chat   (+3 each, capped at +18)
  + Verified Commits     (+8 each)
  − Blind Copy-Paste AI  (−4 each)
  − Huss / Fake Excuses  (−12 each)

(Result is rounded and clamped between 0 and 100; ties break by higher commits, then fewer excuses.)

Adjust any metric inline with +/− buttons to watch rankings, progress bars, and rank stickers (#1 Dorayaki MVP, #2 Gadget Builder, #3 Nobita Napper, #4 Chief LARPer) update live.
Click Log Scan to Leaderboard to apply the latest scan (+1 Commit for ≤30%, +1 Huss penalty for 31–65%, +2 Huss penalty for ≥66%; plus +1 Copy-Paste AI when Footprint Audit flags ≥4 copy-paste prompts with a score ≥31%).
Click Reset Team Data to restore the default 4-member roster.
4. 4D Pocket Scan History

Every completed scan is automatically saved as a timestamped receipt in 4D Pocket Excuse Receipts:

Displays teammate name, scan mode badge, LARP percentage badge, input/telemetry snippet, verdict label, and local timestamp.
Color-coded by tier (good, sus, bluff) with a live receipt counter badge.
Persists across browser refreshes using localStorage (husshuss_detector_state_v1 for team state and husshuss_detector_history_v1 for history) and includes a Clear Receipts button.
How to Run Locally

No build tools, package managers, or backend servers are required.

Option 1: Open Directly in a Browser
Clone or download this repository:
bash
git clone <your-repo-url>
cd husshuss-detector
Double-click index.html (or open it with your browser via File → Open File…).
Option 2: View via GitHub Pages
Push index.html, style.css, app.js, and README.md to your GitHub repository.
Open Settings → Pages in the repository.
Under Source, choose Deploy from a branch, select main and / (root), and click Save.
Visit the published URL GitHub provides (https://<username>.github.io/<repo-name>/).

Note: All data is stored locally in your browser's localStorage. On some browsers or strict privacy modes, localStorage may be cleared when opening index.html over file://—hosting via GitHub Pages avoids that.

Project Structure
text
husshuss-detector/
├── index.html   # Page layout, 3-mode scanner UI, SVG emblem & LARP-O-Meter gauge
├── style.css    # Responsive layout, animations, cards, and UI styling
├── app.js       # State persistence, scoring/fallacy rules, rendering & event logic
└── README.md    # Project documentation
Tech Stack & Credits
HTML5 — Semantic markup, accessible tabs/roles, and inline SVG graphics.
CSS3 — CSS custom properties, responsive CSS Grid/Flexbox layout, and keyframe animations.
Vanilla JavaScript (ES6+) — Zero-dependency application logic, regex fallacy/receipt heuristics, clipboard API with fallback, and localStorage persistence.
Google Fonts — Inter and Space Grotesk linked from index.html (gracefully falls back to system fonts when offline).

Created by Hemanth.
