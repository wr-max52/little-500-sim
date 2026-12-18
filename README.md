# Little 500 Sim

A browser bike-race sim of the men's Little 500 at Bill Armstrong Stadium. It is mobile first and lives in one HTML file. You ride your team's first set: the pace lap, the green flag, the pack racing, and your first exchange.

**Play:** open `index.html` in a browser, or use the GitHub Pages link for this repo.

## Controls

| | Phone | Desktop |
|---|---|---|
| Steer | Hold or tap the **left / right side** of the screen, **slide** your finger left and right, or turn on **TILT** and tip the phone | ← → or A / D |
| Sprint on / off | Tap **SPRINT** (it's a toggle) | Space |
| Brake (coaster-brake skid) | Hold **BRAKE**, the button above SPRINT. It works any time and pulses as you come into your pit | Hold ↓ or S |
| Pause / mute all sound | The ❚❚ and ♪ buttons, top right | P (or Esc) / M |
| Fullscreen / restart | | F / R |
| Start, skip the pace lap | **TO THE LINE**, **SKIP TO TURN 4** | Enter |

The bar at the bottom shows the **draft zone**: where the pocket behind the wheel ahead sits, so you can steer into it.
Music is a synthesized rave track generated live in the browser (nothing licensed or downloaded). The ♫ button mutes it.

You pedal automatically at tempo (335 W), and you steer. A sprint pushes 860 W, and about 900 W on the burn. The sprint tank holds **30 s** and refills in **15 s**. Run it dry and you're **gassed for 10 s**: no sprint and 15% less power. 

## How the race works (and what it's based on)

- **Track:** a quarter-mile cinder oval. A lap is 410 m on the inside line (50.95 mi / 200 laps). The field turns left. The main grandstand and press box are on the south front straight, with the start/finish halfway down it. The Tardy Center sits on the north side, flanked by covered bleachers. Smaller separate sections close off both ends, with the championship banners on the east-end embankment. The soccer pitch with its goals sits in the infield.
- **Start:** the intro opens on the back straight with the pace car leading the field in rows of three, like at Indy. The camera cuts to the pack in Turn 4, the pace car pulls into the infield, and the green flag drops at the start/finish line halfway down the front straight. That's when you take control. You start **P3**, on the outside of row 1.
- **Field:** 10 teams, not 33. Black Key Bulls wear the champion's yellow jersey (they won in 2024, 2025 and 2026). The pole sitter wears green unless it's the champ. FIJI rides in purple. Every other jersey color is a stand-in, set in the `TEAMS` list.
- **Pits:** 33 pit slots of 16 ft each, spaced all the way around the outside of the track. Teams pick in qualifying order: P1 and P2 pick before you, and you pick yours on the menu map.
- **Exchange:** you signal (a hand up for 3 s), then **burn**, a sprint off the front to open a gap. Swing to the outside, lock the coaster brake to skid into your pit, and hand off under 16 mph to a teammate who is already running. Your outgoing rider has to stop by the end of the next pit, or the team takes a 2 s penalty. Too fast through your box means you miss it and go around. Half the AI teams exchange a lap earlier than you, so you can watch how it's done.
- **Bikes:** the spec bike, identical for every team. It's a single speed with a coaster brake and 46x18 gearing, 700c wheels with 32 mm tires and flat rubber pedals (no toe clips). The drop bars are taped and plugged, with no brake levers.
- **Bots fight back:** sprint past a bot and it answers. It jumps on your wheel and sprints until its tank is empty, then it's gassed. Pick your moment.
- **Bumps and wrecks:** every touch with another rider makes you wobble. A light rub is fine, and the wobble settles in a couple of seconds (a red glow at the screen edge shows how close you are). A hard swerve into someone, leaning on them, a second hit while you're still wobbling, or plowing into a wheel puts you down. You take the rider you hit with you, and riders right behind pile in. The race drops into slow motion for a crash replay: a low trackside shot, an orbit of the pile-up, then a crane shot as the field rides away. Then it's "Your team wrecked, get on the bike and chase!" and you're back on your bike where it stopped. Tap to skip the replay. You get a couple of seconds of grace before bumps count again, and the crashed AI riders remount and chase too.
- **Scoring:** the order after every team's first exchange, with penalties counted as time. The exchange card shows your average lap, your best lap, the handoff speed and positions gained or lost from P3.

## Physics

- Power-based model: `m·dv/dt = P/v − ½ρ·CdA·|v_air|·v_air,along·(1−draft) − Crr·m·g − brake`. It uses ρ 1.2, CdA 0.36 (0.385 out of the saddle), Crr 0.011 on cinders and 88 kg for rider plus bike.
- **Draft:** you save about 51% of your drag tucked in close, about 35% at 2 m and about 18% at 5 m. Drafting several wheels in a row stacks, up to 68%. The rider you're following also gets a 5% push.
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
- The layout follows the screen: portrait and landscape phones keep the draft bar, BRAKE and SPRINT under your thumbs, and a computer gets larger readouts, a centred draft bar and key hints.

## Tuning

All the numbers are in the `CFG` block at the top of the script: power, CdA, Crr, stamina, handoff speed and penalty.
