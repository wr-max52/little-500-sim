# Combining the year fields with the women's race

Two pieces of work meet here:

- **This branch (the year setting):** `L500` holds every field, men's (`L500.M`, 1951 on) and women's (`L500.F`, 1988 on). `yearField(race, year)` turns one year into the team list. `game.race` is `'M'` and nothing sets it to `'F'` yet.
- **The women's race branch (`claude/epic-curie-w04dwl`):** adds `game.women`, `setField(women)`, the 100-lap race, the women's physics, faces and hair, and two fixed lists, `MEN_TEAMS` and `WOMEN_TEAMS`.

The women's data is ready and tested (`yearField('F', 2026)` returns 33 teams with the right jerseys). What is left is the join below.

## What to do when the two are merged

1. **Teams block (this will conflict).** Keep this branch's version. Delete `MEN_TEAMS` and `WOMEN_TEAMS`: `L500` replaces both. Keep `let TEAMS = yearField(...)`.
2. **`setField(women)`.** Replace its body with:
   ```js
   game.women = women; game.race = women ? 'F' : 'M';
   const years = fieldYears(game.race);
   fillYears();                                   // rebuild the <select> for this race (see step 3)
   setYear(years.includes(game.year) ? game.year : years.reduce((a, y) => (Math.abs(y - game.year) < Math.abs(a - game.year) ? y : a)));
   ```
   `setYear` already resets the pick, rolls the grid and redraws the menu. Drop the `teamFlags` recolor from `setField`: `rollGrid` does it now.
   Its early return (`if (game.women === women && TEAMS === ...) return;`) becomes `if (game.women === women) return;`.
3. **The year list.** The block that fills `#yearSel` runs once, for the men's years. Wrap its `sel.innerHTML = ...` line in a `fillYears()` function so `setField` can call it. The women's list starts at 1988.
4. **`rollGrid`.** Keep `raceTen()` and the pole swap from this branch, and the women's qualifying times from the other: `q: game.women ? rand(163.5, 171) : rand(145, 152)`.
5. **`startRace`.** Keep `r.jerseyTeam = team;` from this branch. The old `champ` / `white` flags are gone: a team's `jersey` is `'yellow'`, `'green'`, `'white'` or `null`, and `color` / `accent` are already what it wears.
6. **`teamFlags`.** Both branches add the same array. Keep one declaration, and this branch's loop (ten flags, colored in `rollGrid`).
7. **Menu text.** `#teamNote` and `#yearNote` are filled in `buildMenu`. The women's branch's `#fieldTag` can stay as it is.

## Things that differ in the women's fields

- **No Cutters rule.** "Cutters first" and "Cutters always in white" apply only when `race === 'M'`. Nothing to change.
- **Fewer than 33.** The women's race had 30 teams in 1988, as few as 17 (2021), and a full 33 only in 2006, 2010, 2012 to 2014 and 2024 on. The menu shows whoever rode. The track always has ten.
- **Poles.** 2021 had no qualifying (both races), so nobody wears green that year.
- **White jersey.** Women's Spring Series champions are known for 2024 (Kappa Alpha Theta) and 2025 (Alpha Chi Omega). Other years use the Team Pursuit winner, 1994 on.
- **Colours.** The women's branch's stand-in colours are carried into `KNOWN` in `tools/build_fields.py`, with one change: Alpha Delta Pi is azure, not white, because white now means a jersey. Sororities wear their own colours.
- **Names.** The sheets say `CSF` where the women's branch says "Christian Student Fellowship". To show the long name, add it to `FIX` in `tools/build_fields.py`.

## Checking it

Open the game, pick the women's race, and step the year from 2026 back to 1988. Each year should show that year's field, with the 1988 list starting at Willkie Sprint (the first winner). From the console: `__l5.yearField('F', 1988).map((t) => t.name)`.
