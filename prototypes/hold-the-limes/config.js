// PROTOTYPE - NOT FOR PRODUCTION
// Question: is planning a layout that keeps troops cared for and walls manned tense and satisfying across 10 rounds?
// Date: 2026-12-09
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- The campaign -------------------------------------------------------------------
  rounds:          { value: 10,  min: 3,  max: 20,  step: 1 },    // rounds to hold until relief
  start_money:     { value: 300, min: 100, max: 800, step: 10 },  // denarii at round 1
  base_budget:     { value: 200, min: 50, max: 600, step: 10 },   // the legate's budget before favor
  budget_growth:   { value: 18,  min: 0,  max: 60,  step: 1 },    // + denarii per round as the threat grows
  favor_start:     { value: 60,  min: 10, max: 100, step: 5 },    // the legate's favor, 0 = recalled
  budget_cut_below:{ value: 25,  min: 0,  max: 60,  step: 5 },    // favor under this: "budget cut" warning
  wage:            { value: 5,   min: 0,  max: 20,  step: 1 },    // denarii per legionary per round
  recruit_fee:     { value: 15,  min: 0,  max: 60,  step: 1 },    // denarii per recruit
  recruits_per_round: { value: 2, min: 0, max: 8,  step: 1 },     // recruits sent through a gate each round

  // ---- Building costs (denarii) ------------------------------------------------------------
  cost_barracks: { value: 80, min: 10, max: 300, step: 5 },
  cost_mess:     { value: 70, min: 10, max: 300, step: 5 },
  cost_well:     { value: 30, min: 5,  max: 200, step: 5 },
  cost_granary:  { value: 60, min: 10, max: 300, step: 5 },
  cost_armory:   { value: 70, min: 10, max: 300, step: 5 },
  cost_wall:     { value: 8,  min: 1,  max: 60,  step: 1 },
  cost_gate:     { value: 40, min: 5,  max: 200, step: 5 },
  cost_tower:    { value: 60, min: 10, max: 300, step: 5 },
  sell_refund:   { value: 0.75, min: 0, max: 1, step: 0.05 },     // share of the cost back on selling

  // ---- Layout rules (reach in tiles, Chebyshev) ---------------------------------------------
  well_range:     { value: 3, min: 1, max: 8, step: 1 },  // barracks this close to a well rest well
  mess_range:     { value: 3, min: 1, max: 8, step: 1 },  // barracks this close to a mess hall eat
  mess_capacity:  { value: 8, min: 2, max: 24, step: 1 }, // legionaries one mess hall feeds
  armory_range:   { value: 5, min: 1, max: 10, step: 1 }, // towers this close get full arrows
  granary_range:  { value: 5, min: 1, max: 10, step: 1 }, // troops fighting this close stay fed
  beds_per_barracks: { value: 4, min: 1, max: 10, step: 1 },

  // ---- Hit points ---------------------------------------------------------------------------
  hp_wall:     { value: 200, min: 20, max: 1000, step: 10 },
  hp_gate:     { value: 320, min: 20, max: 1500, step: 10 },
  hp_building: { value: 160, min: 20, max: 1000, step: 10 },
  hp_tower:    { value: 220, min: 20, max: 1000, step: 10 },
  hp_keep:     { value: 900, min: 100, max: 4000, step: 50 },
  hp_legionary:{ value: 70,  min: 10, max: 300, step: 5 },

  // ---- The garrison -------------------------------------------------------------------------
  leg_dps:      { value: 14,  min: 1, max: 60, step: 1 },     // melee damage per second at full needs
  leg_speed:    { value: 1.7, min: 0.3, max: 5, step: 0.1 },  // tiles per second
  leg_reach:    { value: 1.15, min: 0.5, max: 2, step: 0.05 },// tiles; >1 lets a man on the wall strike out
  leash:        { value: 8,   min: 2, max: 20, step: 1 },     // tiles from the keep the men will chase
  tower_range:  { value: 4.5, min: 1, max: 10, step: 0.5 },   // tiles
  arrow_damage: { value: 16,  min: 1, max: 80, step: 1 },
  arrow_interval:{ value: 1.1, min: 0.2, max: 4, step: 0.1 }, // seconds between arrows, full supply
  no_ammo_rate: { value: 0.3, min: 0.05, max: 1, step: 0.05 },// fire rate without an armory in reach
  eff_min:      { value: 0.35, min: 0, max: 1, step: 0.05 },  // fighting strength at needs all zero

  // ---- Needs (0-100), applied the night before each attack and after it ----------------------
  rest_with_well: { value: 45,  min: 0, max: 100, step: 1 },
  rest_no_well:   { value: 10,  min: -50, max: 100, step: 1 },
  rest_tent:      { value: -12, min: -50, max: 50, step: 1 },  // a man with no bed
  rest_fight_cost:{ value: 15,  min: 0, max: 60, step: 1 },
  food_mess:      { value: 45,  min: 0, max: 100, step: 1 },
  food_no_mess:   { value: -20, min: -60, max: 50, step: 1 },
  food_granary_drain: { value: 3,  min: 0, max: 60, step: 1 }, // fighting in a granary's reach
  food_field_drain:   { value: 18, min: 0, max: 60, step: 1 }, // fighting out of reach
  morale_factor:  { value: 0.4, min: 0, max: 2, step: 0.05 },  // morale moves by (avg(food,rest)-50) * this
  morale_unpaid:  { value: -25, min: -80, max: 0, step: 1 },
  morale_clean:   { value: 8,   min: 0, max: 40, step: 1 },
  morale_casualty:{ value: -3,  min: -20, max: 0, step: 1 },   // per comrade lost
  desert_below:   { value: 25,  min: 0, max: 80, step: 1 },
  desert_chance:  { value: 0.45, min: 0, max: 1, step: 0.05 },
  min_garrison:   { value: 2,   min: 0, max: 10, step: 1 },    // fewer after desertion: the post is lost

  // ---- The legate's favor --------------------------------------------------------------------
  favor_keep_dmg:     { value: 0.5, min: 0, max: 3, step: 0.05 }, // per % of the keep lost
  favor_building_lost:{ value: 3,  min: 0, max: 20, step: 1 },
  favor_debt:         { value: 15, min: 0, max: 50, step: 1 },
  favor_no_gate:      { value: 5,  min: 0, max: 30, step: 1 },
  favor_waste:        { value: 3,  min: 0, max: 20, step: 1 },    // per idle building
  favor_unmanned:     { value: 2,  min: 0, max: 20, step: 1 },    // per tower with no crew
  favor_clean:        { value: 8,  min: 0, max: 30, step: 1 },
  favor_grumble:      { value: 5,  min: 0, max: 30, step: 1 },    // average morale under 40

  // ---- The enemy ------------------------------------------------------------------------------
  raider_hp:   { value: 45,  min: 5, max: 400, step: 5 },
  raider_speed:{ value: 1.3, min: 0.2, max: 4, step: 0.1 },
  raider_dps:  { value: 8,   min: 1, max: 80, step: 1 },
  axeman_hp:   { value: 150, min: 10, max: 800, step: 10 },
  axeman_speed:{ value: 0.8, min: 0.2, max: 4, step: 0.1 },
  axeman_dps:  { value: 16,  min: 1, max: 80, step: 1 },
  axeman_armor:{ value: 0.5, min: 0, max: 0.9, step: 0.05 },  // share of arrow damage stopped
  slinger_hp:  { value: 35,  min: 5, max: 400, step: 5 },
  slinger_speed:{ value: 1.0, min: 0.2, max: 4, step: 0.1 },
  slinger_range:{ value: 3.5, min: 1, max: 8, step: 0.5 },
  slinger_damage:{ value: 9, min: 1, max: 60, step: 1 },
  slinger_interval:{ value: 1.6, min: 0.3, max: 5, step: 0.1 },
  ram_hp:      { value: 520, min: 50, max: 3000, step: 10 },
  ram_speed:   { value: 0.45, min: 0.1, max: 2, step: 0.05 },
  ram_dps:     { value: 55,  min: 5, max: 300, step: 5 },
  siege_hp:    { value: 650, min: 50, max: 3000, step: 10 },
  siege_speed: { value: 0.35, min: 0.1, max: 2, step: 0.05 },
  siege_drop:  { value: 4,   min: 1, max: 10, step: 1 },      // raiders a siege tower lands on the wall
  siege_deploy:{ value: 3,   min: 0.5, max: 10, step: 0.5 },  // seconds at the wall before they land
  ladder_chance:{ value: 0.35, min: 0, max: 1, step: 0.05 },  // raiders with ladders, from ladder_from
  climb_time:  { value: 2.5, min: 0.5, max: 10, step: 0.5 },  // seconds to climb a palisade
  hp_growth:   { value: 0.06, min: 0, max: 0.3, step: 0.01 }, // enemy hit points + this share per round

  // ---- The waves ------------------------------------------------------------------------------
  raid_base:     { value: 4, min: 1, max: 30, step: 1 },  // raiders in round 1
  raid_per_round:{ value: 2, min: 0, max: 10, step: 1 },
  axe_from:      { value: 2, min: 1, max: 20, step: 1 },  // first round with axemen
  slinger_from:  { value: 3, min: 1, max: 20, step: 1 },
  ram_from:      { value: 5, min: 1, max: 20, step: 1 },
  ladder_from:   { value: 5, min: 1, max: 20, step: 1 },
  siege_from:    { value: 8, min: 1, max: 20, step: 1 },
  east_from:     { value: 3, min: 1, max: 20, step: 1 },  // a second side attacks from this round
  west_from:     { value: 6, min: 1, max: 20, step: 1 },
  south_from:    { value: 9, min: 1, max: 20, step: 1 },
  spawn_window:  { value: 22, min: 3, max: 90, step: 1 }, // seconds over which a wave arrives
  fast_speed:    { value: 2.5, min: 1, max: 6, step: 0.5 },// F during an attack
};
