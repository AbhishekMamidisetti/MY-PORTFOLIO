# Abhishek Mamidisetti · Engineering Portfolio

A personal portfolio for my work in embedded systems, software, AI, civic technology, and engineering simulation. The homepage introduces my experience and skills, and the dedicated Projects page brings together 21 projects and academic explorations.

## Explore the portfolio

| Page | What you’ll find |
| --- | --- |
| [Home](index.html) | Scroll-driven portrait animation, About Me, résumé, skills, competition highlights, and contact links |
| [Projects](projects.html) | Disaster response and safety, software and civic technology, and embedded systems and simulations |

Featured work includes **VECTRA-THERM**, a disaster-response drone project with a [presentation PDF](project-docs/vectra-therm-presentation.pdf), **SafeAir**, a low-cost LPG leak detector, and [**AwaazNyaya**](https://awaaznyaya.aheadtune8.chatgpt.site/), a voice-first tool for drafting civic complaints. Project images are concept renderings.

## Run locally

Clone the repository and start a static server with Python 3.

```bash
git clone https://github.com/AbhishekMamidisetti/MY-PORTFOLIO.git
cd MY-PORTFOLIO
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). The site uses HTML, CSS, and vanilla JavaScript. There are no packages to install or build steps to run.

## Repository layout

| Path | Purpose |
| --- | --- |
| `index.html` | Portfolio homepage |
| `projects.html` | Project gallery |
| `portfolio.css` | Shared styling and responsive layouts |
| `portrait.js` and `background/` | Scroll animation and image frames |
| `project-images/` | Project gallery images |
| `project-docs/` | Supporting project documents |
| `site-assets/` | Base styles, favicon, and template license |
