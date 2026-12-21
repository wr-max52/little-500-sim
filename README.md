# Little 500 Sim

A browser bike-race sim of the men's and women's Little 500 at Bill Armstrong Stadium. It is mobile first and lives in one HTML file. You ride the whole race: the pace lap, the green flag, the pack racing, every exchange, and the checkered flag. Pick the men's 200 or the women's 100 on the menu, or just the last 5 or last 10 laps of either: a short intro (pace car, green flag, the late race, your team's last exchange) puts you on the bike with fresh legs for the sprint home, and a button skips straight to it.

**Play:** open `index.html` in a browser, or use the GitHub Pages link for this repo.

## The start menu: build your race

- Under the welcome line the menu says **BUILD YOUR RACE** and lists six rows: **Year**, **Team**, **Men's or women's**, **Event**, **Conditions** (the wind, and clear or rain) and **Pit**. Each row shows what is picked.
- Each row has its own icon: a calendar, the picked team's jersey in its colors, two riders, a checkered flag, the wind (a rain cloud when it rains) and a pit tent. How to play has a question mark.
- Tap a row to open its picker. Opening one shuts the one that was open, and tapping the open row shuts it.
- **START** is under the rows. You don't have to open anything: press it straight away and you ride the last 5 laps of the most recent men's race. The line on the button names the race you are about to ride.
- **How to play** under START opens the controls and the rules.

## Men's and women's races

- **Event** on the menu has two big buttons side by side, **Women's 100** and **Men's 200**, and three small ones under them: **Last 5**, **Last 10** and **Open track**.
- **Open track** is the warm up before the race: no call to the bikes, no pace lap, no finish. The field is already riding and racing each other (drafting, pulling through, attacking, riding sets and exchanging). Your coach says "run exchanges", your team hands off in the same cutscene as the Last 5 intro, and you're on the bike. The HUD has a lap counter in place of the race totals, the coach says yes every time you signal, and **Change team or race** in the pause menu goes back to the setup screen (the exchange count is in the pause menu too). In code it is `game.open`: `game.totalLaps` is `Infinity`, so nothing that waits for the closing laps or the finish ever fires.
- A full race names its field: 100 laps is always the women's race and 200 is always the men's.
- A **Men's / Women's** toggle sits in the **Men's or women's** row of the menu. It is your pick, and **Last 5**, **Last 10** and **Open track** ride it. It starts on the men's, and the event starts on **Last 5**. **Men's 200** and **Women's 100** name their own field: picking one overrides the toggle without moving it. The toggle dims, an orange note says it is overridden, and your pick is back when you leave the full race. Pressing the toggle itself always wins: with a full race picked, it switches that race to match.
- The team list, qualifying times, pit picks and the flags on the main stand all switch with the field.
- **Women's field:** every women's field since 1988, picked with the same **YEAR** setting as the men's (see [Every field since 1951](#every-field-since-1951)). Switching race keeps the year, or takes the nearest one that race ran. The pole goes around 2:44.
- **Women's race rules:** 100 laps and 5 required exchanges (one per 20 laps, the same rule as the men's 10 in 200).
- **Women's riders:** their own faces (arched brows, lashes, fuller lips, no stubble) and their own hair under the helmet: a ponytail, a braid, a low bun, two braids or a tucked bob. The hair changes with the rider at every exchange.
- **Women's pits:** the crew under each canopy are teammates in team shirts, and most teams have a woman coaching at the fence.
- **Women's race on screen:** the menu badge, the pace lap card, the finish banner, the podium backdrop and the results all name the race you rode (Women's or Men's Little 500). The starting call notes that the women have answered it since 1988.
- **History on the infield:** the legends by the podium (both races) now include one of the 1988 winners of the first women's race, next to the two in Theta black and gold from 1987. Women on the sidelines have women's faces too.
- **Women's pace:** the numbers in `WOMEN_PHYS` (265 W tempo, 680 W sprint, 76 kg) put the winner at about 1:10 in calm air, the real women's pace. The men's numbers are untouched.

## Loading screen

- While the stadium builds, the logo sits over a **Did you know?** card with a fact about the race. The card fades out and a new fact fades in every 12 seconds, in a new random order on every load.
- The line at the bottom says what the crew is doing (pumping tires, raking the cinders, taping handlebars) and changes every 2.2 seconds.
- The text lives in two lists near the top of `index.html`: `BOOT_FACTS` and `BOOT_JOBS`. Add a string to either list to add a line. Keep a fact to about two sentences so the card fits on a phone.
- The timing is set by `FACT_MS` and `JOB_MS`, just above the lists.
- The first fact card fades in **1 second** after the page starts, and the loading screen stays up for at least **3 seconds**, even when the game is ready sooner.
- If loading hits an error, or the game is not ready after **6 seconds**, the screen says **Please refresh your page** with a Refresh button. If the game does finish after that, it still fades to the menu.
- Those three times are `FACT_IN_MS`, `BOOT_MIN_MS` and `BOOT_FAIL_MS`. The 1 second fade in is a CSS animation (`#bootFact.first`) because building the stadium holds up the page's timers, so change it there too.

## Controls

| | Phone | Desktop |
|---|---|---|
| Steer | Hold or tap the **left / right side** of the screen, **slide** your finger left and right, or turn on **TILT STEER** in the pause menu (allow motion access when the phone asks) and tip the phone | ← → or A / D |
| Sprint on / off | Tap **SPRINT** (it's a toggle) | Space |
| Brake (coaster-brake skid) | Hold **BRAKE**, the button above SPRINT. It works any time and pulses as you come into your pit | Hold ↓ or S |
| Signal for an exchange | Tap **SIGNAL**. It shows above BRAKE as you ride past your pit | E |
| Change who takes the bike next (optional) | Tap a rider on the **pit board**. It shows under the track map for 5 s after the coach says yes. Your tap lights up for 2 s, then it is set | 1 to 4 |
| Pause and open the race menu | The ❚❚ button, top right. It is the only button on the HUD that isn't for riding | P (or Esc) |
| Mute all sound | **SOUND** in the pause menu | M |
| Fullscreen / restart | | F / R |
| Restart at the line (back to the green flag, same field and wind) | **Restart at the line** in the pause menu or on the results screen | L |
| Start, skip the pace lap | **START**, **SKIP TO TURN 4** | Enter |

### The pause menu

The HUD shows only what you act on while riding. Top left is the track map with the gap board under it. Top right is the wind (an arrow and mph), your position and the lap. The rest is the draft meter, the flag, your speed, the lane bar, the energy tank and the buttons. Everything else is in the pause menu (❚❚, P or Esc), and the race holds while it is open:

- **The race:** the race time, your position, your lap, laps to go, exchanges made out of those required, which of your four riders is on the bike, how much energy the three in the pit have back, and the running order.
- **Start over:** restart at the line (once the green flag has flown), restart from the pace lap, or go back to the setup screen to change team or race.
- **Sound and setup:** sound, music, next track, tilt steer on a phone and fullscreen on a computer.
- **Controls:** the keys on a computer, the touches on a phone.

Tap **RESUME**, tap outside the menu, or press P to ride on. The exchange count is not on the HUD: a warning comes up under the track map only when you are running out of laps for the exchanges you still owe.

The bar at the bottom shows the **draft zone**: where the pocket behind the wheel ahead sits, so you can steer into it.
Get into a rider's draft and you're pulled onto their wheel and held there: the bike matches their speed instead of riding past. Steering breaks the pull. Hit **SPRINT** and you swing out and go around.
Bots hold wheels the same way: they sit about half a metre off the wheel ahead and a full metre off yours, and they leave a clear lane beside you. Move **up the track** a few feet (0.8 m, `pullOff`) with bots lined up on your wheel, leave that room open for a moment (0.4 s, `pullHold`), and the line pulls through on the inside. It does not matter how you get there: a hard swing, a slow slide or a few taps all count. As soon as you start to move up (0.25 m, `pullOpen`) the bot on your wheel holds its line and stops following you, so the room you open stays open. Moving down the track is not a pull off. A rival comes around your outside only when it attacks, or when you are going too slow (under 20 mph, or gassed). The bot on your wheel moves first and takes the front, with a jump if it has the legs. Each bot behind takes the wheel in front of it, so the whole line goes by and you have to slot in.
Music is six synthesized tracks generated live in the browser (nothing licensed or downloaded): rave, house, trance, drum and bass, synthwave and a flat-out one for the last two laps. Each runs through an intro, a main section, a breakdown and a drop, then the next comes in. Every exchange starts a new track. **MUSIC** in the pause menu turns the music off and **NEXT TRACK** skips to the next one. The menu shows the name of the track.

You pedal automatically at tempo (335 W), and you steer. A sprint pushes 860 W, and about 900 W on the burn. Your **energy bar** drains slowly in the wind, grows back quickly in a draft and drops fast in a sprint. Run it dry and you're **gassed**: no sprint and 15% less power until you recover (see Energy below).

## How the race works (and what it's based on)

- **Track:** a quarter-mile cinder oval. A lap is 410 m on the inside line (50.95 mi / 200 laps). The field turns left. The main grandstand and press box are on the south front straight, with the start/finish halfway down it. The Tardy Center sits on the north side, flanked by covered bleachers. Smaller separate sections close off both ends, with the championship banners on the east-end embankment. The soccer pitch with its goals sits in the infield, dressed for race day: the mechanics' tent with bikes up on work stands and racks of spares, timing and scoring by the line, the winners' podium, the medical tent and its ambulance, TV camera towers, water tents, carts, photographers and corner marshals.
- **Qualifying:** the grid is set by Qualifications, four timed laps with one rider each. The pole goes around 2:25. The times are on the menu in rows of three, and you qualify P3.
- **Start:** the PA calls "Riders, mount your Little 500 bicycles!". Then the intro opens on the back straight with the pace car leading the field in rows of three, like at Indy. The camera cuts to the pack in Turn 4, the pace car peels off into the Turn 3 infield and parks there for the rest of the race, and the green flag drops at the start/finish line halfway down the front straight. That's when you take control. You start **P3**, on the outside of row 1.
- **The pace car** changes with the decade of the year you pick. Nothing on the menu says so: it is a bit of flair. IMS has said the Little 500 "is led every year by an Indianapolis 500 Pace Car", so each car follows the record as far as it goes. No car carries a maker's name, only period Little 500 lettering and the year.
  - **1950s:** the light blue convertible that paced Indianapolis in 1952 and led the Little 500 first (IU Archives photo P0027484). Documented.
  - **1960s:** the white pony car convertible with blue stripes from the 1964 Indianapolis 500. Inferred from the Indy list.
  - **1970s:** the white muscle convertible with black and red stripes from 1970, which an owner's account says went on to Bloomington. Weakly documented.
  - **1980s:** the silver over blue wedge coupe from 1982. Inferred.
  - **1990s:** the red two seat roadster from 1991. Inferred.
  - **2000s:** the black over silver sports coupe from 2008. Inferred.
  - **2010s:** the orange muscle coupe with white stripes from 2010, which IDS photo captions show leading the men's pace lap that April. Documented.
  - **2020s:** a cream and crimson fastback coupe with a strobe bar. The car is supplied by Indy, but this one is the game's own design.
  - The open cars carry a driver and a waving grand marshal on the pace lap. Parked, every car is empty with its lamps off. In code: `PACE_CARS` holds the eight cars, `buildPaceCar()` lofts and paints one, and `parkPaceCar()` puts it on the grass (`PACE_PARK`). The short races and Open track start with it already parked.
- **Field:** 10 teams on the track, picked out of the full field of 33. The **Year** row at the top of the menu takes you to any race since 1951 (there was none in 2020): it changes which teams you can pick, their names and their jerseys, and nothing else. Cutters lead the list every year. The ten that race are your team, that year's jersey holders, and the best finishers of that year's real race. See [Every field since 1951](#every-field-since-1951). Each team is four riders who take the bike in turn, and each is their own person: skin tone, face, helmet, glasses, shoes, socks and gloves. At an exchange the rider who was waiting is the one who rides away, and the one who came in runs it out.
- **Pits:** 14 pit slots of 16 ft each, seven along the outside of each straight and none in the turns. Teams pick in qualifying order: P1 and P2 pick before you, and you pick yours on the menu map.
- **Calling the exchange:** you choose when to come in. As you ride past your pit (from 80 m before it to just beyond it) you signal, and your coach answers. If at least half your energy bar is gone, or you're 6 laps into your set, it's "Bring it in!" and you exchange the next time around. If not, it's "Ride harder!" and you stay out; ask again next lap. Half means half of the bar that rider came on with, so a rider who came on tired has less to burn. The thresholds are `coachEnergy` and `coachLaps` in `CFG`. The AI teams exchange every few laps all race long; the set length is picked on the menu.
- **No exchanges in the opening laps:** the first 10 laps of the men's race and the first 5 of the women's (`noExMen`, `noExWomen`). Signal before that and the coach says "Not yet!". The rivals wait too: their first exchanges come from lap 11 (lap 6 in the women's). Last 5, Last 10 and Open track have no such rule.
- **Four riders, and their rest:** each team's four riders are numbered 1 to 4 and each has their own energy bar. The one on the bike spends and refills theirs as before. The three in the pit get theirs back by the clock, not by laps, and each at the rate of their own Recovery stat: a rider with Recovery 75 fills an empty bar in 1000 seconds (`restS`, about 17 minutes), the Workhorse (92) in about 12 minutes and the Wild Ace (66) in about 21. After 10 minutes in the pit from empty the Workhorse is back to about 84% and the Wild Ace to about 47%. The pause menu shows each resting rider's bar and how long until it is full. At an exchange the rider coming off starts to rest with whatever they have left, and the next one takes the bike with whatever they have got back. Send a rider back out too soon and they have little sprint, so exchanging every couple of laps runs all four down.
- **Builds:** every team has one Sprinter, one Lap Eater, one Workhorse and one Wild Ace, dealt at random to riders 1 to 4. The build name is on each tile of the pit board, and the pause menu lists each rider's five stats (SPR END REC HAN EXC).
  - **Who goes next:** your coach picks from the three who are resting, by energy plus fit (`coachPick`). The Lap Eater starts a full race. The Sprinter is kept in the pit from 30 laps to go (`saveLaps`) and rides the last set if they have 60% of their bar (`sprinterMin`); Last 5 and Last 10 put the Sprinter on the bike at the intro's exchange. The coach never sends a rider under 20% while another has over 60% (`coachLow`, `coachHigh`). When the coach says yes to an exchange, the pit board comes up under the track map for 5 seconds (`pickSec`): four numbered tiles, each with that rider's energy, the one on the bike dimmed and the coach's pick in yellow. Tap another tile (or press 1 to 4) to send that rider instead, or leave it alone. The tile you tap lights up and lifts, the others dim, the board reads "Your pick: Rider 3, locking in" and a bar fills across the tile for 2 seconds (`pickHold`). Tap a different tile in that time to change your mind. Then the pick is set. The board then folds down to one line, "Rider 3 is up next!" with that rider's energy bar, and goes away after 3 seconds.
  - Rivals rest the same way and their coaches use the same pick. On the open track nobody tires. In code: `r.cur` is the rider on the bike, `r.nextUp` is who is next, `r.legs` holds the four bars, and `restInPit` does the resting.
- **Exchange:** with the coach's yes your hand goes up for 3 s, then you **burn**, a sprint off the front to open a gap. Swing to the outside and lock the coaster brake to skid down to about 10 mph as you reach your pit. The bike never stops: it's the baton, and it leaves the pit at whatever speed you hand it off. Your next rider waits on the inside of the pit lane, crouched and looking back up the track. About a second before you get there they start running, timed to come up level with your saddle at your speed. You swing a leg over and step off on the wall side, and they take the bars at a run and jump on. How it goes depends on your speed and your line as you reach them:
  - **A running exchange:** on their right, between them and the wall, at 8 to 12 mph (`handLo` to `handHi`). They match you, take the bike at a run, and it carries its speed out of the pit. Let go of the brake under 10 mph and you soft-pedal back up to it, so braking early is safe but slow. A running exchange is graded on two things, your speed and your line:
    - **Speed:** fast is 11 mph and up (`handFast`), on pace is 9.5 mph and up (`handPace`), and under that is the slow side.
    - **Line:** tight is within 1 m of your runner's right (`handTight`). Wider than that and they reach across.
    - **Perfect** (fast and tight): their run goes into the bike. It leaves the pit 4.5 mph quicker than you brought it in, and they are pedalling in 0.3 s. The risk is the point: 12 mph is the limit, and over it you blow through.
    - **Great** (fast but wide, or on pace and tight): 1.8 mph quicker out of the pit.
    - **Good** (one of the two): the bike keeps its speed, as before.
    - **Exchange stat:** the window and the mount belong to the rider taking the bike. A good one runs faster and gets up to speed sooner, so the top of the window moves with them (about 12.4 mph for a Wild Ace, 11.4 for a Workhorse, 12 for a standard rider), and they are on the pedals sooner at every grade (about 10% quicker for a Wild Ace, 16% slower for a Workhorse). The gauge shows the window of the rider who is waiting. Fast and on pace do not move.
    - **Rough** (slow side and wide): still a running exchange, but the fresh rider is 0.8 s getting on the pedals.

    The push and the mount time for each grade are in `LAUNCH`, and the rivals are graded the same way.
  - **Blew through:** faster than they can run. You go by them, the bike skids down to a crawl, and they chase it down the track. The longer the chase, the longer they take to get on and pedalling. Nothing slows you down for you: you keep pedalling at tempo until you touch the BRAKE, a sprint stays on if you leave it on, and your legs only stop by themselves in the last 14 m, right at the pit (`EX.ease`). Only the BRAKE gets you down to 10 mph. Once you have braked, letting go soft-pedals back up to 10 mph and no faster. Come through the pit lane too fast and the bike may go down, and only the speed counts, sprinting or coasting: over 18 mph it is 25% of the time, over 24 mph 35%, and over 30 mph 75% (the tiers in `pitCrash`). The exchange is still made, but your next rider has to pick the bike up off the cinders.
  - **Too slow:** under 8 mph there's no running exchange. They jog up, the shot cuts, and the bike leaves the pit at the crawl you brought it in at.
  - **Off the line:** on their left, or out of the pit lane at under 16 mph. They have to come across to the bike, and the shot cuts to them riding away.
  - Ride into the back of them and you crash: the exchange still counts, and the fresh rider carries on once they're back on the bike. Go past your pit flat out on the racing line and it's a miss: go around. Miss twice and the exchange is called off with a 2 s penalty.

  Coming in, the speed readout turns into a handoff gauge (brake, matched, too slow, and ★ PERFECT when your speed and line are both on it; inside the window it says which of the two is missing), and the lane bar shows the lane to hit in blue with your waiting rider as a dot beside it. A clean handoff gets a short slow-motion clip. Either way you get a summary of the set you just rode, with the grade and its three parts each rated (speed in, line, launch), which closes itself after a few seconds, or tap RIDE ON or ✕, or press any key. Then you ride on as the next rider, with the energy they got back in the pit (a full bar and sprint if they are rested).
- **Required exchanges:** one for every 20 laps, so 10 in the men's 200 laps and 5 in the women's 100. In Last 5 and Last 10 the intro's exchange is your last required one. Each one you're short adds 10 s at the finish. The count is under the minimap.
- **Lapped riders:** a rider a lap down is still on the track with you. You can draft them, and you can hit them. When the leaders come up to lap a rival (the blue flag with the orange stripe), it moves to the outside and lets them by. From lap 198, teams off the lead lap stay out of the leaders' way (the lap 198 rule).
- **The pack:** the rider on the front does a pull, harder than tempo, then pulls off: up the track, easing. The line pulls through on the inside, and the rider who pulled off slides back alongside it and slots in a few wheels down, where the rider behind opens a gap for them. Every group does it, the leaders and the chasers. Now and then the rider on the wheel sits on instead of pulling through (more often on tired legs, and in the last 10 laps): the leader swings up, nobody comes, and they have to get going again. Riders come around a wheel that's going nowhere: a gassed rider, one sitting up, or one a lap down. A rider dropped after an exchange chases the pack back down rather than riding alone. Riders pace themselves on what's left in the tank, and a rival who's empty gets brought in early by their coach. In calm air the winner takes about 2:14 (yellows included), inside the real 2:10 to 2:15. Wind adds a few minutes.
- **Your turn on the front:** when the rival you're following pulls off, your bike does not go with them. You get a PULL THROUGH call and the rivals on your wheel wait a moment (`pullWait`) for you to choose.
  - **Pull through:** hold your line. You go by on the inside and you're on the front, with the line on your wheel.
  - **Stay on their wheel:** steer up the track after them. The rivals behind you pull through instead, and you follow the leader back down onto the last wheel. With nobody behind you, the leader gives up and goes back to the front.
  - **Pull off yourself:** on the front with rivals on your wheel, move up the track a few feet, leave the room open, and they pull through inside you. They come around your outside only when they attack or you are going too slow.
- **The words:**
  - **Pull:** your turn on the front, in the wind.
  - **Pull off:** the pull is done. Swing up the track, to the outside, and ease.
  - **Pull through:** go by on the **inside** of the rider who pulled off, and take the front.
  - **Come around:** go by a rider on the **outside**.
  - **Sit on:** stay on a wheel and refuse to pull through.
- **Crashes and the yellow flag:** rivals go down without you too, most often in Turn 3, in a tight pack, on tired legs, sprinting wheel to wheel, and more as the race goes on. Whoever is right on their wheel goes down with them, and riding into a bike or a body on the cinders puts you down. One or two riders down and the race stays green. Three or more down within 10 s (`yellowDown`, `yellowWindow`) brings out the yellow: no passing and no attacks (SPRINT is off), the leader rolls round at just under 16 mph (a 60 s lap) and everyone follows, closing up behind. Once the track is clear there's one or two more laps under yellow, then the green. A yellow is a cheap time to exchange: your coach says yes after two laps of your set, and some rival teams bring their rider in too. A rider coming in holds their place in the line all the way to the pit, with no sprinting and no passing, and the fresh rider may not pass anyone on the way back up to the pace. The field is free to ride past them while they slow for the handoff, so an exchange under yellow never gains a place and usually costs a few. That goes for you and for rivals. A race can finish under yellow.
- **Loose cinders:** the track is flat, with no banking, and the cinders loosen as the race goes on, so the speed you can carry through a turn drops lap by lap. Turns 3 and 4 are the worst. Sprint into them too fast and your rear wheel slides and you wobble. Keep sprinting through a turn near that limit and the wheels can wash out and put you down on your own. The chance is nothing at the green flag and grows as the cinders loosen, up to 3% for a sprint through the whole of Turns 3-4 on the last lap (less in Turns 1-2). Rivals who sprint through the turns go down the same way, twice as often as you.
- **The finish:** rival teams make their last exchange with 8 to 14 laps to go. Attacks get more frequent with 10 to go. On the last lap every rival still on the lead lap jumps for the line, somewhere between 160 and 330 m out.
- **Gap board:** under the track map, like the broadcast's ticker: the top four and you, with the gap to the leader in seconds or laps down. It turns yellow under a caution. The pause menu has the whole running order, with every team's exchange count.
- **Bikes:** the spec bike, identical for every team. It's a single speed with a coaster brake and 46x18 gearing, 700c wheels with 32 mm tires and flat rubber pedals (no toe clips). The drop bars are taped and plugged, with no brake levers.
- **Bots fight back:** sprint past a bot and it answers. It jumps on your wheel and sprints until its tank is empty, then it's gassed. Pick your moment.
- **Bumps and wrecks:** every touch with another rider makes you wobble. A light rub is fine, and the wobble settles in a couple of seconds (a red glow at the screen edge shows how close you are). A hard swerve into someone, leaning on them, a second hit while you're still wobbling, or plowing into a wheel puts you down. Your front wheel is the weak spot: riding into the wheel ahead, or coming together with a rider you overlap from behind, wobbles you 1.75 times as much as the same knock on your back wheel, and it takes less closing speed to go straight down. A rival whose front wheel gets hit (by you or by another rival) can go down too. You take the rider you hit with you, and riders right behind pile in. The race drops into slow motion for a crash replay: a low trackside shot, an orbit of the pile-up, then a crane shot as the field rides away. Then it's "Your team wrecked, get on the bike and chase!" and you're back on your bike where it stopped. Tap to skip the replay. You get a couple of seconds of grace before bumps count again, and the crashed AI riders remount and chase too.
- **Handles stat:** the rider on the bike scales every one of those odds: the wobble a touch gives you (and how fast it settles), washing out in a sprinted turn, a rival going down in the pack or from a front wheel touch, and the bike going down in the pit lane when you come in too hot. A Wild Ace has about 15% less of each and a Workhorse about 7% more. Grip, the speed a turn holds and the closing speed that puts you straight down do not change.
- **Finish:** the first rider to complete the last lap takes the checkered flag. Everyone else is flagged the next time they cross the line, so lapped riders finish a lap or more down. Penalties count as time. The results show the finishing order with gaps, your lap times, exchanges, time in a draft and wrecks.
- **Finish cinematic and podium:** when you cross the line the race drops into slow motion for three shots (low on the track under the banner, alongside with the grandstand behind, then a crane up) with your rider sitting up, arms in the air. Tap or press Space to skip. Then the podium on the infield: the top three teams on steps in their colours, the trophy on the top step, confetti, and your team beside it if you missed the top three. The stats panel has race awards (fastest lap, most laps led, most exchanges, top speed, winning margin, winner's average speed, most wrecks), your own numbers and the finishing order.

## Every field since 1951

The fields come from the IU Student Foundation's own results sheets ([Results and Records](https://www.myiu.org/events/little500/results.html)): every finishing order and every qualifying order, men's since 1951 and women's since 1988. `tools/build_fields.py` reads those sheets and writes the `L500` block in `index.html`. It also holds the name clean-up (the sheets have 75 years of typos) and every team's colours.

- **Who you can pick:** everyone who rode that year, in the order they finished. A full field is 33. Some years fewer rode (23 in the 2021 men's race, and most women's races before 2024).
- **Cutters first:** they lead the list every year. They first rode in 1984, so in an earlier year they take the last finisher's place in the list.
- **Yellow jersey:** the defending champion, which is the winner of the race before.
- **Green jersey:** the pole winner, the fastest qualifier that year. That team also starts from the pole here, unless it is your team (you always start P3).
- **White jersey:** the Spring Series champion. IUSF publishes no list of those, so it is the champion where a report names one (men's 2017, 2024 and 2025) and otherwise that year's Team Pursuit winner, from 1994 on. That part is a stand-in.
- **A team with two jerseys** wears yellow first, then green, then white. The Cutters' own kit is white, so they ride in white every year and change only for the champion's yellow. In a year they hold the pole, nobody wears green.
- **Team colours:** fraternities and sororities wear their organization's own colours. Residence halls and independents get a guess from the name or a steady stand-in colour. Change any of them in `KNOWN` in `tools/build_fields.py` and run it again.

To rebuild the data: download `little-500-race.xlsx`, `little-500-qualifications.xlsx` and `little-500-team-pursuit.xlsx` from the page above into one folder, then run `python3 tools/build_fields.py <that folder>` (it needs `openpyxl`).

The women's fields are `L500.F` and the men's are `L500.M`. The men's / women's choice sets `game.race`, and `setField` refills the year list for that race. The Cutters rules apply to the men's race only.

## Physics

- Power-based model: `m·dv/dt = P/v − ½ρ·CdA·|v_air|·v_air,along·(1−draft) − Crr·m·g − brake`. It uses ρ 1.2, CdA 0.36 (0.385 out of the saddle), Crr 0.011 on cinders and 88 kg for rider plus bike.
- **Draft:** you save about 51% of your drag tucked in close, about 35% at 2 m and about 18% at 5 m. Drafting several wheels in a row stacks, up to 68%. The rider you're following also gets a 5% push.
- **Wind:** it gusts, and its direction shifts. Whoever is at the front takes it all. The wind hits each rider as apparent wind: your speed plus the wind. On an oval it's a headwind on one straight, a tailwind on the other and a crosswind in the turns.
- **Crosswind:** the draft pocket slides downwind. You can see this in the wake on the track, and the green zone on the lane bar moves with it. If the pocket slides inside the curb, you're in the gutter.
- **Corners:** grip on the cinders limits your speed in the turns. Riding the outside covers more ground.

## Energy (the VO2 max model)

- VO2 max is the most oxygen a rider can use, so it sets the top of what they can do aerobically. Here that ceiling is 360 W. About 87% of it, 313 W, is **critical power**: the most a rider can hold on oxygen alone.
- Every watt above critical power comes out of a fixed anaerobic reserve of 12 kJ. That reserve is the **energy bar**. Riding below critical power pays it back at half the rate, because the body refills slower than it spends. In a draft of more than 12% it pays back at the full rate.
- Effort is the power you're pushing, less what the draft takes off. About 70% of tempo power goes into the air, so a 40% draft makes 335 W feel like about 240 W. The readout by your speed shows effort as a share of VO2 max.
- **In the wind** at tempo you push 335 W, about 93% of VO2 max and just over critical power. The bar drains about 7% a lap.
- **On a wheel** tempo costs about 240 W behind one rider and less deep in the pack, so the bar grows about 15% a lap or more. It takes roughly a 10% draft just to break even, so the edge of the pocket won't refill you.
- **A sprint** is 860 W, about 2.4 times VO2 max. It burns about 4.5% of the bar a second, so a full bar lasts about 22 s.
- **Gassed:** with the bar empty you can't sprint and your power drops 15%, to 285 W at tempo, so you lose the wheel unless you're already on one. It clears once the bar is back to 12%: about 20 s on a good wheel, well over a minute alone in the wind.
- The AI riders use the same model. Your teammate starts the next set with the bar they got back in the pit: full if they have rested long enough (see Four riders, and their rest).

### Rider stats

Every team has one of each of four builds, dealt at random to riders 1 to 4. Each rider has five stats from 0 to 99, where 75 is the rider described above, and every build adds up to 375.

| Build | Sprint | Endurance | Recovery | Handles | Exchange |
|---|---|---|---|---|---|
| Sprinter | 92 | 64 | 70 | 74 | 75 |
| Lap Eater | 64 | 92 | 76 | 73 | 70 |
| Workhorse | 72 | 76 | 92 | 68 | 67 |
| Wild Ace | 73 | 66 | 66 | 90 | 80 |

A stat moves a number the sim already has by `1 + span × (stat − 75) / 25`, so a rider of all 75s is exactly the stock rider. The builds are the `BUILDS` table and the spans are `STAT` in `CFG`.

- **Sprint** scales sprint power and max force (span 0.10): a Sprinter kicks at about 918 W, a Lap Eater at about 822 W. From tempo the Sprinter is about half a second quicker over 200 m. Rivals keep their own random spread on top.
- **Endurance** scales critical power (span 0.04). Tempo power is the same for everyone, so a Lap Eater rides the same speed in the wind but the bar drains slower: after 5 laps alone it has about 76% left and a Sprinter about 51%.
- **Recovery** scales the refill below critical power on the bike (span 0.25) and, more strongly, the rest in the pit (`recPit`, span 0.6): the Workhorse rests about 1.8 times as fast as the Wild Ace, so they are clearly fresher when they get back on.
- **Handles** scales the odds, not the grip (span 0.25): the wobble from a bump and how fast it settles, washing out in a sprinted turn, going down in the pack, and the bike going down in the pit lane. A Wild Ace has about 15% less of each, a Workhorse about 7% more.
- **Exchange** belongs to the rider taking the bike. It scales how fast they can run (span 0.15), which moves the top of the handoff window: about 12.4 mph for a Wild Ace, 11.4 for a Workhorse, 12 for a stock rider. It also scales the mount time (span 0.5): a Wild Ace is on the pedals about 10% sooner.

**Coaches** use the builds. The Lap Eater starts a full race, the Sprinter is kept in the pit from 30 laps to go and takes the last exchange (it is the last one once a team has exchanged inside the final 14 laps), and in between the pick weighs freshness and fit. Each rival coach has a small leaning of their own toward each rider (`coachFav`), so the teams do not all send the same build at the same time.

**How it balances.** Over 36 headless races of each in calm air, against the same field with every stat at 75:

| | Builds | All 75s |
|---|---|---|
| Men's winner | 2:14:03 | 2:14:21 |
| Women's winner | 1:10:29 | 1:10:44 |
| Wrecks a race (men's / women's) | 8.1 / 3.0 | 7.4 / 3.9 |
| Yellows a race (men's / women's) | 0.58 / 0.19 | 0.56 / 0.39 |
| Time in a draft | 32% | 32% |

Each build's average speed on the bike is within 2% of the others, a team finishes on its Sprinter about four times in five, and the Wild Ace has the best handoffs (about two in three are Great or better, against one in six for the Workhorse). Wrecks are few enough that two batches of the same field differ by a wreck or so a race, so the wreck and yellow rows are level within chance.

`tools/check_stats.js` checks all of this headless. `node tools/check_stats.js` rides each build and takes a few seconds; `node tools/check_stats.js --batch 12` also runs the races in the table (about 3 minutes). It needs `playwright` and `three@0.170.0`, like `tools/check_yellow.js`.

## Seeing the wind and the draft

- Each rider leaves a wake on the track that trails along the apparent wind. The wake you're drafting turns green when it's working and yellow at the edge.
- Air streaks drift with the wind. Behind a wheel the air moves with the rider, so the streaks around you go short and quiet.
- Flags on the stands, the flag stand and the corner flags stream downwind. Gusts lift cinder dust, the trees sway, and the goal nets move.
- In the HUD, a wind arrow shows the wind relative to you (up is on your back, down is on your nose) with its speed in mph, plus gust warnings and a draft meter.
- The wind noise in your ears drops when you're in a draft.

## Rain

Open **Conditions** on the start menu. Under the wind there is a toggle: **Clear** or **Rain**. Rain goes with any wind, and the sky changes behind the menu as you pick it.

The rain is light and for the look only. Grip, drag, the draft and the energy model are the same wet or dry.

- The drops are thin streaks like the air streaks, carried on the same wind. They slant the way the flags fly, lean harder in a gust, and come at you when you ride into them.
- The sky is a low grey overcast, the light goes flat and the shadows go faint.
- The cinders and the pit apron go dark, and the gutter runs wet. Nothing stands on the track.
- Puddles and mud show up on the infield grass, in spots where nothing is standing.
- Gusts lift no dust off wet cinders.
- About half the crowd pulls on a poncho and a few put up umbrellas. So do people standing round the infield.
- You hear a soft hiss of rain under the wind.

## Look, and how it holds up on a phone

- The stadium is modelled on race day at Bill Armstrong: dark cinders with a packed groove, the truss gantry and START · Little 500 · FINISH banner over the line, checkered banners on the wall, the crimson press box, full aluminum bleachers, numbered jerseys, and pits laid out as on race day: the alternates wait on the apron in front of the fence, some spinning on trainers, each team's coach leans on the fence watching their rider, and the team canopies stand behind it.
- Everything is drawn in the browser. Surfaces are generated from smooth noise at load, and one painted sky lights the scene, so there are no image files to download.
- Three quality tiers (phone, tablet, computer) set texture size, shadow resolution, crowd density and tree count. They are in the `Q` block.
- If frames run slow the game lowers its render resolution a step. If that doesn't help (the browser is capping the frame rate, as in low power mode), it puts the resolution back.
- The layout follows the screen: portrait and landscape phones keep the draft bar, BRAKE and SPRINT under your thumbs, and a computer gets larger readouts, a centred draft bar and key hints.

## Tuning

All the numbers are in the `CFG` block at the top of the script: power, CdA, Crr, the energy model (`vo2maxW`, `cpFrac`, `wPrime`), how much each rider stat moves its number (`STAT`), the coach's energy threshold, the opening laps with no exchanges and how long a rider takes to rest (`noExMen`, `noExWomen`, `restS`), the handoff speed window (`handV`, `handLo`, `handHi`), how hard rivals pull and chase (`pullK`, `chaseK`), the yellow-flag pace and crash rate (`yellowV`, `yellowCatch`, `crashRate`), how much grip the cinders lose (`looseBy`, `turn34`), and the odds of washing out in a sprinted turn (`slipV`, `slipMax`, `slip12`, `slipRival`). The four builds are the `BUILDS` table just under `CFG`, and the coach's pick is `sprinterMin`, `saveLaps`, `coachLow`, `coachHigh` and `coachFav`.
