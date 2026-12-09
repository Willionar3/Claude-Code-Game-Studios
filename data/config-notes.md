# The values' notes

What `prototypes/hold-the-limes/config.js` said beside its values, kept here because `data/config.json`
holds no comments. The values themselves are in `data/config.json`.

- `seed`: every gameplay random call reads rng(), seeded from this (or ?seed= in the address)

---- The campaign -------------------------------------------------------------------
- `rounds`: rounds to hold until relief
- `start_money`: denarii at round 1
- `base_budget`: the legate's budget before favor
- `budget_growth`: + denarii per round as the threat grows
- `favor_start`: the legate's favor, 0 = recalled
- `budget_cut_below`: favor under this: "budget cut" warning
- `wage`: denarii per legionary per round
- `recruit_fee`: denarii per recruit
- `recruits_per_round`: recruits sent through a gate each round

---- Building costs (denarii) ------------------------------------------------------------
- `sell_refund`: share of the cost back on selling

---- Layout rules (reach in tiles, Chebyshev) ---------------------------------------------
- `well_range`: barracks this close to a well rest well
- `mess_range`: barracks this close to a mess hall eat
- `mess_capacity`: legionaries one mess hall feeds
- `armory_range`: towers this close get full arrows
- `granary_range`: troops fighting this close stay fed

---- Hit points ---------------------------------------------------------------------------

---- The garrison -------------------------------------------------------------------------
- `leg_dps`: melee damage per second at full needs
- `leg_speed`: tiles per second
- `leash`: tiles from the keep the men will chase
- `tower_range`: tiles
- `arrow_interval`: seconds between arrows, full supply
- `eff_min`: fighting strength at needs all zero

---- Needs (0-100), applied the night before each attack and after it ----------------------
- `rest_tent`: a man with no bed
- `food_granary_drain`: fighting in a granary's reach
- `food_field_drain`: fighting out of reach
- `morale_factor`: morale moves by (avg(food,rest)-50) * this
- `morale_casualty`: per comrade lost
- `min_garrison`: fewer after desertion: the post is lost

---- The legate's favor --------------------------------------------------------------------
- `favor_keep_dmg`: per % of the keep lost
- `favor_waste`: per idle building
- `favor_unmanned`: per tower with no crew
- `favor_grumble`: average morale under 40

---- The enemy ------------------------------------------------------------------------------
- `axeman_armor`: share of arrow damage stopped
- `siege_drop`: raiders a siege tower lands on the wall
- `siege_deploy`: seconds at the wall before they land
- `ladder_chance`: raiders with ladders, from ladder_from
- `climb_time`: seconds to climb a palisade
- `hp_growth`: enemy hit points + this share per round

---- The waves ------------------------------------------------------------------------------
- `raid_base`: raiders in round 1
- `axe_from`: first round with axemen
- `east_from`: a second side attacks from this round
- `spawn_window`: seconds over which a wave arrives

---- Animation and marching ------------------------------------------------------------------
- `anim_attack`: seconds an attack's swing, thrust or chop takes to draw
- `march_cadence`: steps per second when legionaries march; all in step
- `stride`: strides per tile for the enemy's out-of-step walk
- `fall_time`: seconds a dying figure takes to fall
- `corpse_time`: seconds a fallen figure lies there, fading at the end
- `hit_flash`: seconds a figure flashes when it is hit
- `crew_march`: 1 = tower crews march from their barracks and the tower fires only once they arrive; 0 = they start in the tower
- `man_the_walls`: 1 = at the horn, the field legionaries march to posts on the palisade facing the scouted sides; 0 = they wait at their barracks
