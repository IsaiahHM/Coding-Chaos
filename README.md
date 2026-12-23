# Coding Chaos — Interactive Coding & Systems Quiz

An interactive classroom quiz web app for Years 7–10 students featuring concept questions, **Add Code** challenges, and **Remove Code** debugging tasks across six computing focus areas.

## Features

- **Stage 4 & Stage 5 Progression**: Players choose **Stage 4 (Years 7–8)** or **Stage 5 (Years 9–10)**, starting at the lower year and earning promotion to the upper year by mastering all lower-year topics (`1000 / 1000` each).
- **Five Difficulty Modes**: Simple, Standard, Advanced, Mixed, and **Dynamic** (adapts up after 2 consecutive correct answers and eases down after 2 misses).
- **AI Non-Repeating Question Generator**: Synthesizes fresh, syllabus-aligned questions on the fly across Python, SQL, HTML, CSS, JavaScript, and Spreadsheet formulas, backed by a persistent Seen Registry so questions never repeat.
- **2-Attempt Coding Challenges**: Add Code and Remove Code tasks give students 2 attempts with a retry nudge before revealing the model solution.
- **Player Profiles & Skill Mastery Matrix**: Local profiles (Gmail, Apple, or Email + SHA-256 hashed password) with an SVG Cyber-Circuit Radar Core and Microchip Radial Node mastery display (`0–1000`).
- **Teacher Exports**: One-click **Copy Summary** and **Download CSV Report** on the Results screen.

## Run Locally

No build step or dependencies required — serve the folder with any static server:

```bash
python3 -m http.server 8767
```

Then open [http://localhost:8767](http://localhost:8767).

## Deploy on GitHub Pages

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and click **Save**.
