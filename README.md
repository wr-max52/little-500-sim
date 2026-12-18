# Little 500 Sim

A browser bike-race sim of the men's Little 500 at Bill Armstrong Stadium. It is mobile first and lives in one HTML file. You ride your team's first set: the pace lap, the green flag, the pack racing, and your first exchange.

**Play:** open `index.html` in a browser, or use the GitHub Pages link for this repo.

## Controls

| | Phone | Desktop |
|---|---|---|
| Pick your lane | Slide your thumb on the **lane bar** (bottom left) | ← → or A / D |
| Sprint on / off | Tap **SPRINT**, or tap the screen | Space, or click |
| Brake into the pit | Hold **BRAKE** (the sprint button turns blue on your exchange lap) | Hold Space |

You pedal automatically at tempo (335 W). A sprint pushes 860 W. Your energy bar drains slowly in the wind, grows back slowly in a draft and drops fast in a sprint (see Energy below).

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

## Energy (the VO2 max model)

- VO2 max is the most oxygen a rider can use, so it sets the top of what they can do aerobically. Here that ceiling is 360 W. About 87% of it, 313 W, is **critical power**: the most a rider can hold on oxygen alone.
- Every watt above critical power comes out of a fixed anaerobic reserve of 12 kJ. That reserve is the **energy bar**. Riding below critical power pays it back at half the rate, because the body refills slower than it spends.
- Effort is the power you're pushing, less what the draft takes off. About 70% of tempo power goes into the air, so a 40% draft makes 335 W feel like about 240 W. The readout above the controls shows effort as a share of VO2 max.
- **In the wind** at tempo you push 335 W, about 93% of VO2 max and just over critical power. The bar drains about 7% a lap.
- **On a wheel** tempo costs about 240 W behind one rider and less deep in the pack, so the bar grows about 11% a lap or more. The deeper the draft, the faster it grows. It takes roughly a 10% draft just to break even, so the edge of the pocket won't refill you.
- **A sprint** is 860 W, about 2.4 times VO2 max. It burns about 4.5% of the bar a second, so a full bar lasts about 22 s.
- **Gassed:** with the bar empty you can't sprint and can only hold 282 W, so you lose the wheel unless you're already on one. It clears once the bar is back to 15%.
- The AI riders use the same model. Your teammate starts the next set with a full bar.

## Seeing the wind and the draft

- Each rider leaves a wake on the track that trails along the apparent wind. The wake you're drafting turns green when it's working and yellow at the edge.
- Air streaks drift with the wind. Behind a wheel the air moves with the rider, so the streaks around you go short and quiet.
- Flags on the stands, the flag stand and the corner flags stream downwind. Gusts lift cinder dust, the trees sway, and the goal nets move.
- In the HUD, a wind arrow shows the wind relative to you (head, tail or cross), plus gust warnings and a draft meter.
- The wind noise in your ears drops when you're in a draft.

## Tuning

All the numbers are in the `CFG` block at the top of the script: power, CdA, Crr, the energy model (`vo2maxW`, `cpFrac`, `wPrime`), handoff speed and penalty.
