# Game Brief: Hold the Limes

## In your words
My idea is a fort builder that acts through ancient-medival times with mechnics that require specific layouts in order to care for troops, defend the walls, and make sure the base is running well and capable to defend.

1. Layout rules: I like your ideas for basic rules.
2. Ancient to Medival: There are different eras that can be pre selected, and building a base in different eras have different buildings and challenges.
3. The threat: Starts out as raids, but the longer the base lasts, the harder the siege gets.
4. Your role: Only place and plan.
5. Troop care: A few needs shown on each unit.
6. The economy: A certain budget given per round by whatever ruler is dictating you. THis base is part of some non-important larger city and empire.
7. What a loss is: Either the keep falls, or interior bad judgment on resources and allocation can also cause you to fail.
8. Look and View: Angled top-down with pan and zoom in a crisp illustrated style
- Round 2, 1. Era: Roman Frontier
- Round 2, 2. Bad judgment: All of those can make you lose. (troops desert when needs go unmet; the ruler cuts the budget or recalls you)
- Round 2, 3. The end: Hold for N rounds
- Round 2, 4. First trouble: I like that idea (a light raid in round 1, the first real test around round 3)

- After play: I like it, its of course missing things like more details and animations, but its a great start
- After play: I liked completing my base for the first time, like hitting the initial checkboxes and fully making a wall ring around my base

**Pitch:** Command a forgotten Roman frontier fort on a stingy budget from Rome: lay out barracks, mess halls, wells and walls so your legionaries stay fed, rested and loyal, then watch them hold the line against raids that swell into a full siege.

**Genre:** fort builder: city builder (layout) + tower defense (walls and waves) + light colony sim (troop needs)

**Controls:** mouse: pick a building from the bar, click to place (the ghost shows adjacency bonuses), right-click to sell; right-drag or WASD/arrows to pan, wheel to zoom; Space starts the attack. *(guessed)*

**Question:** is planning a layout that keeps troops cared for and walls manned tense and satisfying across 10 rounds?

**Hooks:** adjacency layout rules decide whether troops thrive; the Empire is a stingy, judging boss; a raid slowly becomes a siege.

**Intent:** staged failure *(you said: the keep falls, desertion, or recall)*

## Look and references
- Look: crisp illustrated vector, warm sandstone and timber on a green-ochre frontier field; red-and-bronze legionaries, blue-grey woad-painted barbarians; each need shown as a small icon ring above a unit; signature detail: the eagle standard over the keep dips as morale falls. Every figure drawn, no emoji, no plain circles.
- References: Stronghold (fort layout and walls) *(guessed)*, Kingdom Rush (readable waves, crisp look) *(guessed)*, Banished (a needs-driven settlement) *(guessed)*.
- View: 2.5D · Camera: angled top-down, about 50 degrees, with pan and zoom.

## First minute
The era select shows Roman Frontier, with the other eras greyed "coming later". The fort opens with a keep, a stretch of palisade and 4 legionaries. A dispatch from the legate sets the budget: 300 denarii. You place a barracks, and its ghost glows green beside the well ("+rest"); a mess hall touching it ("+food"); an archer tower on the wall shows which armory range covers it. You press Start: a handful of raiders hit the gate, and your rested, fed troops hold it, and you see why.

## Challenge
Round 1 is a light raid that teaches. Round 3 is the first real test: two sides at once, and a gap in food or rest shows as wavering troops. From round 5 rams and ladders arrive; by round 8, siege towers. Losses are staged: unmet needs lower morale until troops desert; overspending or a fort left unready lowers the legate's favor, then the budget is cut, then you are recalled. The keep falling ends it too.

## Core loop
- Build phase: the budget arrives; place, sell or rearrange buildings, watching adjacency bonuses and needs coverage.
- Attack phase: raiders, then siege forces, assault the walls while troops fight on their own.
- Report: casualties, troop needs, morale, and the legate's verdict (favor up or down sets the next budget).
- Repeat, harder each round, until you hold 10 rounds or fall.
- Leads: the city builder leads placement, adjacency and needs; tower defense leads the waves, walls and the fight; the Empire's budget leads the economy.

## Goal & fail state
- Win: hold the fort for 10 rounds *(N = 10 provisional)* until relief arrives.
- Lose: the keep falls; morale collapses into desertion until too few defenders remain; or the legate recalls you (favor at zero).

## Features
- [x] Grid placement with a ghost preview, adjacency bonuses shown before placing, and sell-back
- [x] Roman buildings: barracks, mess hall, well, granary, armory, wall, gate, archer tower, keep
- [x] Layout rules: barracks need a well and a mess hall near them (rest, food); towers need an armory in range (ammunition); a granary's range feeds the troops on the walls
- [x] Legionaries with 3 needs (food, rest, morale), shown on each unit, that drive how well they fight
- [x] Waves from the forest edge that grow from raid to siege: 4 enemy kinds, each attacking differently (raider, armoured axeman, slinger at range, ram crew) *(guessed)*
- [x] The legate's budget each round and a favor meter, with dispatches that judge your choices
- [x] A round report; a win at round 10 and three ways to lose
- [x] Era select (Roman Frontier playable, other eras locked) (thin stand-in)
- [x] Soldiers march to their posts and towers; walk, attack, hit and death animations for every figure

## Your systems
- Layout rules to care for troops, defend the walls and keep the base running · in the slice
- Eras that can be pre-selected, each with its own buildings and challenges · thin stand-in *(guessed)*
- Raids that grow into a siege the longer the base lasts · in the slice
- A few needs shown on each unit · in the slice
- A budget per round from the ruler · in the slice
- Failing from bad judgment on resources and allocation · in the slice

## Keep
- completing the base for the first time: ticking off the legate's first orders *(you said)*
- fully closing a wall ring around the base, the ground inside turning to packed earth *(you said)*

## Avoid
- Steering units by hand: you only place and plan.

## Out of scope
- Other eras playable (Greek hillfort, Viking ringfort, high-medieval castle): add it as a feature
- A campaign of maps: grow it
- Upgrade trees with several branches per building: add it as a feature
- Enemies that find a new way around your walls as you build: change it after play

## Build order
1. The slice: one Roman frontier map, build and attack rounds with budget and favor, the layout rules, troop needs, 4 enemy kinds, a win at round 10 and three ways to lose.
2. More buildings and upgrades.
3. The next era.

---
**Kill condition:** if the layout rules feel like a checklist rather than a puzzle after two tuning rounds.

**Who it's for / what they feel:** strategy fans who like planning; pride in a fort that works, and the strain of keeping it working on a tight budget. *(guessed)*

**Games you love / don't:** —
