# Product

<!-- impeccable:product-schema 1 -->

Every field below is inferred from the repository, the organisers' Challenge 01 brief and the team plan (PLAN.md). Muaz asked for this work to run unattended on 9 Dec 2026; nothing here was confirmed in an interview. Corrections go in ops/QUESTIONS.md.

## Platform

web

## Users

Primary (inferred): the shift supervisor of a small café inside a mall, four crew on a shift, standing behind the bar under bright shop lighting, glancing at a tablet or a wall screen between drinks. Second: the crew member who gets an alert on a phone, one-handed. Third, for this build: hackathon judges and mentors watching on a laptop or a projector in a lit hall, with two or three minutes per team.

## Product Purpose

Lancar reads four zone counts from the shop every 2 seconds (queue, pickup, two seating zones), works out which zone will spill first, and sends one crew member there with the reason. It also plans the roster from an hourly demand forecast and turns the air-conditioning down in a zone nobody is using. Success: fewer customers lost in a rush, measured against the same shift without it.

## Positioning

"In a rush, a café has one spare pair of hands. Lancar tells them where to stand." It acts on counts, not video, and it names the person and the reason. It says when its data is old instead of guessing.

## Operating Context

AI NXT 2026 hackathon, Challenge 01: Intelligent Visitor Flow and Space Utilisation. Everything is simulated in the browser and must be labelled so: the shop, the sensors, the 5G link. The only real leg is the alert to a phone. The page is a static site on GitHub Pages with no build step and must also open from disk. Judges score: working prototype 35, problem fit 20, AI use 15, 5G 15, benefit and sustainability 10, presentation 5.

## Capabilities and Constraints

- Left: the simulated shop floor (canvas). Right: Lancar's dashboard with tabs Now, Results, Space, Energy, Plan ahead, 5G link.
- States that must be unmistakable: ok, busy, act now, closed, reading late, reading unknown (feed lost or sensor blocked).
- A guided run plays one fixed morning with captions.
- No external fonts, scripts or CDNs. Plain JavaScript, no framework.
- Teammates own the forecast, energy, architecture and benefit modules; their panels keep their structure.
- No invented statistics, customers or prices. Simulated numbers carry the word simulated.

## Brand Commitments

Name: Lancar (Malay: smooth, flowing). Team 02. No logo, no mascot, no fixed palette.

## Evidence on Hand

results/before-after.json and results/energy-day.json (30 seeded runs, simulated), web/data/forecast-report.json (a trained forecast tested on 28 unseen days of public sales data). No real shop has been measured.

## Product Principles

- Say what is simulated.
- Show the age of every reading.
- One instruction to one person, with the reason.
- A result is a measured before and after, with its cost.
