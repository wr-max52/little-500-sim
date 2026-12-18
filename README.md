# Little 500 Sim

A browser bike-race sim of the men's Little 500 at Bill Armstrong Stadium. It is mobile first and lives in one HTML file. You ride your team's first set: the pace lap, the green flag, the pack racing, and your first exchange.

**Play:** open `index.html` in a browser, or use the GitHub Pages link for this repo.

## Controls

| | Phone | Computer |
|---|---|---|
| Pick your lane | Slide your thumb on the **lane bar** (bottom left) | ← → or A / D, or drag the lane bar |
| Sprint on / off | Tap **SPRINT**, or tap the screen | Space, or click |
| Brake into the pit | Hold **BRAKE** (the sprint button turns blue on your exchange lap) | Hold Space |
| Pause / mute | The ❚❚ and ♪ buttons, top right | P (or Esc) / M |
| Fullscreen / restart | | F / R |
| Start, skip the pace lap | **TO THE LINE**, **SKIP TO TURN 4** | Enter |

You pedal automatically at tempo (335 W). A sprint pushes 860 W. You get 60 s of sprint, and an empty tank refills in 30 s.

## How the race works (and what it's based on)

- **Track:** a quarter-mile cinder oval. A lap is 410 m on the inside line (50.95 mi / 200 laps). The field turns left. The main grandstand and press box are on the south front straight, and the Tardy Center is on the north side. Temporary bleachers fill the turns, and the soccer pitch with its goals sits in the infield.
- **Start:** the pace car leads the field in rows of three for a pace lap, like at Indy. The camera cuts to the pack in Turn 4, the pace car pulls into the infield, and the green flag drops at the start/finish line. That's when you take control. You start **P3**, on the outside of row 1.
- **Field:** 10 teams, not 33. Black Key Bulls wear the champion's yellow jersey (they won in 2024, 2025 and 2026). The pole sitter wears green unless it's the champ. FIJI rides in purple. Every other jersey color is a stand-in, set in the `TEAMS` list.
- **Pits:** 16-ft pit boxes sit on the outside of the front straight, just before the line. Teams pick pits in qualifying order, and the pole takes the box nearest the line.
- **Exchange:** on your exchange lap, move outside after Turn 3, coast off Turn 4, and brake into your box. Hand off under 12 mph. Your outgoing rider then has to stop by the end of the next pit, or the team takes a 2 s penalty. Too fast through your box means you miss it and go around. Half the AI teams exchange a lap earlier than you, so you can watch how it's done.
- **Scoring:** the order after every team's first exchange, with penalties counted as time. The exchange card shows your average lap, your best lap, the handoff speed and positions gained or lost from P3.

## Physics

- Power-based model: `m·dv/dt = P/v − ½ρ·CdA·|v_air|·v_air,along·(1−draft) − Crr·m·g − brake`. It uses ρ 1.2, CdA 0.36 (0.385 out of the saddle), Crr 0.011 on cinders and 88 kg for rider plus bike.
- **Draft:** you save about 41% of your drag at a 0.3 m gap, about 24% at 2 m and about 9% at 5 m. Drafting several wheels in a row stacks, up to 60%. The rider you're following also gets a 3% push.
- **Wind:** it gusts, and its direction shifts. Whoever is at the front takes it all. The wind hits each rider as apparent wind: your speed plus the wind. On an oval it's a headwind on one straight, a tailwind on the other and a crosswind in the turns.
- **Crosswind:** the draft pocket slides downwind. You can see this in the wake on the track, and the green zone on the lane bar moves with it. If the pocket slides inside the curb, you're in the gutter.
- **Corners:** grip on the cinders limits your speed in the turns. Riding the outside covers more ground.

## Seeing the wind and the draft

- Each rider leaves a wake on the track that trails along the apparent wind. The wake you're drafting turns green when it's working and yellow at the edge.
- Air streaks drift with the wind. Behind a wheel the air moves with the rider, so the streaks around you go short and quiet.
- Flags on the stands, the flag stand and the corner flags stream downwind. Gusts lift cinder dust, the trees sway, and the goal nets move.
- In the HUD, a wind arrow shows the wind relative to you (head, tail or cross), plus gust warnings and a draft meter.
- The wind noise in your ears drops when you're in a draft.

## Look, and how it holds up on a phone

- The stadium is modelled on race day at Bill Armstrong: dark cinders with a packed groove, the truss gantry and START · Little 500 · FINISH banner over the line, checkered banners on the wall, the crimson press box, full aluminum bleachers, team canopies in the pits and numbered jerseys.
- Everything is drawn in the browser. Surfaces are generated from smooth noise at load, and one painted sky lights the scene, so there are no image files to download.
- Three quality tiers (phone, tablet, computer) set texture size, shadow resolution, crowd density and tree count. They are in the `Q` block.
- If frames run slow the game lowers its render resolution a step. If that doesn't help (the browser is capping the frame rate, as in low power mode), it puts the resolution back.
- The layout follows the screen: portrait and landscape phones keep the lane bar and sprint button under your thumbs, and a computer gets larger readouts, a centred lane bar and key hints.

## Tuning

All the numbers are in the `CFG` block at the top of the script: power, CdA, Crr, stamina, handoff speed and penalty.
