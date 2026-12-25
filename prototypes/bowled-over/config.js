// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is juggling customers and shrinking prep bins fun for 24 days?
// Date: 2026-12-23
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (game.js); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  // The day
  day_length: { value: 75, min: 40, max: 180, step: 5 },          // seconds the doors are open, day 1
  day_length_step: { value: 2.5, min: 0, max: 15, step: 0.5 },       // more seconds each day
  day_length_max: { value: 125, min: 60, max: 240, step: 5 },
  customers: { value: 6, min: 3, max: 20, step: 1 },              // customers on day 1
  customers_step: { value: 0.375, min: 0, max: 3, step: 0.025 },  // more each day
  rush_share: { value: 0.45, min: 0, max: 0.9, step: 0.05 },      // share that comes in the midday rush, from day 6 (half of it on days 3 to 5)
  // Patience
  patience: { value: 36, min: 10, max: 90, step: 1 },             // seconds at the counter
  patience_step: { value: 0.35, min: 0, max: 3, step: 0.05 },     // fewer seconds each day
  patience_first_day: { value: 1.7, min: 1, max: 3, step: 0.1 },  // times longer on day 1
  patience_riddle: { value: 1.25, min: 1, max: 2, step: 0.05 },   // times longer for a riddle
  line_drain: { value: 0.35, min: 0, max: 1, step: 0.05 },        // how fast the line loses patience, against the front
  bench_bonus: { value: 0.15, min: 0, max: 0.5, step: 0.01 },     // per Comfy benches level
  peek_cost: { value: 0.12, min: 0, max: 0.5, step: 0.01 },       // patience a peek at the code costs (0 to 1)
  peek_time: { value: 1.3, min: 0.2, max: 5, step: 0.1 },         // seconds
  fidget_at: { value: 0.6, min: 0.1, max: 1, step: 0.05 },        // patience left (0 to 1) when a customer starts tapping a foot
  angry_at: { value: 0.3, min: 0, max: 0.9, step: 0.05 },         // patience left when they get angry and tap twice as fast
  // Prep
  tray_size: { value: 8, min: 4, max: 20, step: 1 },              // portions a tray holds
  tray_bonus: { value: 2, min: 1, max: 6, step: 1 },              // per Deeper trays level
  portions: { value: 3, min: 1, max: 8, step: 1 },                // portions from one item you chop
  clean_bonus: { value: 1, min: 0, max: 4, step: 1 },             // extra when every cut is on the line
  clean_reach: { value: 17, min: 4, max: 40, step: 1 },           // how close to the line is clean, in pixels
  cuts: { value: 5, min: 2, max: 9, step: 1 },                    // swipes per item
  dev_time: { value: 9, min: 2, max: 25, step: 0.5 },             // seconds Dev takes for a batch
  dev_batch: { value: 6, min: 1, max: 12, step: 1 },              // portions in Dev's batch
  dev_board: { value: 3, min: 0, max: 8, step: 1 },               // more in each batch with the Bigger board
  dev_bonus: { value: 0.22, min: 0, max: 0.5, step: 0.01 },       // faster per Dev update
  // The grill: one piece of meat at a time, and only you work it
  grill_time: { value: 20, min: 3, max: 60, step: 1 },            // seconds until the meat is done
  grill_hold: { value: 10, min: 2, max: 40, step: 1 },            // seconds it stays good before it burns
  grill_portions: { value: 3, min: 1, max: 8, step: 1 },          // portions from one piece
  meat_tray: { value: 4, min: 2, max: 16, step: 1 },              // portions a meat tray holds
  meat_bonus: { value: 1, min: 0, max: 4, step: 1 },              // per Deeper trays level
  meat_share: { value: 0.6, min: 0, max: 1, step: 0.05 },         // share of clear orders with meat, once you have some
  // Orders
  riddle_share: { value: 0.24, min: 0, max: 1, step: 0.02 },      // share of riddles on day 1
  riddle_step: { value: 0.0125, min: 0, max: 0.1, step: 0.0025 },  // more each day
  double_share: { value: 0.2, min: 0, max: 1, step: 0.05 },       // orders with extra of something
  ok_line: { value: 0.6, min: 0.2, max: 0.95, step: 0.05 },       // how right a bowl must be to be paid at all
  // Money
  price_base: { value: 4, min: 0, max: 20, step: 0.5 },           // dollars before ingredients
  ok_pay: { value: 0.6, min: 0, max: 1, step: 0.05 },             // share paid for a nearly right bowl
  tip: { value: 4, min: 0, max: 15, step: 0.5 },                  // the most tip, for a perfect and instant bowl
  menu_bonus: { value: 0.12, min: 0, max: 0.5, step: 0.01 },      // per Fancy menu level
  sign_tip: { value: 0.25, min: 0, max: 1, step: 0.05 },          // per Neon sign level
  rent: { value: 12, min: 0, max: 60, step: 1 },                  // dollars on day 1
  rent_step: { value: 1.5, min: 0, max: 15, step: 0.5 },          // more each day
  // The street's favour, 0 (MegaLeaf's) to 100 (yours)
  favour_start: { value: 35, min: 0, max: 100, step: 1 },
  favour_perfect: { value: 1.3, min: 0, max: 5, step: 0.1 },
  favour_ok: { value: 0.2, min: -2, max: 3, step: 0.1 },
  favour_bad: { value: 2, min: 0, max: 8, step: 0.1 },
  favour_walkout: { value: 2.5, min: 0, max: 8, step: 0.1 },
  favour_pull: { value: 5, min: 0, max: 15, step: 0.5 },          // MegaLeaf takes back each night, from day 6
  // MegaLeaf's tricks
  war_price: { value: 0.75, min: 0.3, max: 1, step: 0.05 },       // price war: share of your prices you can charge
  mascot_every: { value: 15, min: 5, max: 60, step: 1 },          // seconds between the mascot's visits
  mascot_wait: { value: 6, min: 2, max: 15, step: 0.5 },          // seconds he stands there on the last day, if you fed him
  mascot_time: { value: 7.5, min: 2, max: 15, step: 0.5 },        // seconds until he steals someone
  jingle_every: { value: 9, min: 4, max: 30, step: 0.5 },         // seconds
  jingle_time: { value: 3.2, min: 1, max: 8, step: 0.2 },         // seconds the notes cover the order
  dev_back: { value: 0.45, min: 0.1, max: 0.9, step: 0.05 },      // when Dev comes back on the poaching day
  fine: { value: 30, min: 0, max: 100, step: 5 },                 // dollars, for failing the inspector
  // The cook-off
  speed_time: { value: 60, min: 20, max: 120, step: 5 },          // seconds
  speed_points: { value: 9, min: 1, max: 30, step: 1 },           // per right bowl
  speed_rival: { value: 50, min: 0, max: 150, step: 1 },          // MegaLeaf's score in round 1
  riddle_time: { value: 75, min: 20, max: 180, step: 5 },         // seconds for four riddles
  riddle_points: { value: 15, min: 1, max: 40, step: 1 },
  riddle_rival: { value: 38, min: 0, max: 150, step: 1 },
  sign_rival: { value: 42, min: 0, max: 60, step: 1 },            // MegaLeaf's signature bowl, out of 60
  sign_max: { value: 8, min: 4, max: 14, step: 1 },               // portions in your signature bowl
  crowd: { value: 25, min: 0, max: 80, step: 1 },                 // points the crowd shares by favour
  // Chapter 2, every kitchen
  k_day_length: { value: 75, min: 30, max: 180, step: 5 }, // seconds the doors are open, day 1
  k_day_step: { value: 1.5, min: 0, max: 10, step: 0.5 }, // more each day
  k_day_max: { value: 105, min: 40, max: 240, step: 5 }, // the longest a day gets
  k_last: { value: 18, min: 0, max: 60, step: 1 }, // seconds of last call, with double tips
  k_refill: { value: 1.1, min: 0, max: 10, step: 0.1 }, // seconds before the next customer takes an empty place
  k_base: { value: 5, min: 0, max: 20, step: 0.5 }, // dollars before ingredients
  k_tip: { value: 4, min: 0, max: 20, step: 0.5 }, // tip for a perfect bowl
  k_streak: { value: 0.15, min: 0, max: 1, step: 0.01 }, // more tip for each perfect bowl in a row, up to 10
  k_move: { value: 5, min: 2, max: 15, step: 1 }, // perfect bowls in a row that earn the big move
  k_test_points: { value: 16, min: 2, max: 60, step: 1 }, // points you need on the test day (2 a perfect bowl, 1 a close one)
  k_test_ease: { value: 2, min: 0, max: 10, step: 1 }, // fewer points needed for each time you failed it
  k_bench: { value: 0.12, min: 0, max: 0.5, step: 0.01 }, // more patience per Comfy benches level
  k_menu: { value: 0.12, min: 0, max: 0.5, step: 0.01 }, // more pay per Fancy menu level
  k_riddles: { value: 0.24, min: 0, max: 1, step: 0.02 }, // share of riddle orders on day 2 of a kitchen; day 1 has none
  k_riddle_step: { value: 0.012, min: 0, max: 0.1, step: 0.002 }, // more each day
  k_riddle_wait: { value: 1.2, min: 1, max: 2, step: 0.05 }, // times longer they wait when it is a riddle
  k_fade: { value: 3, min: 1, max: 15, step: 0.5 }, // seconds an order stays readable when orders fade
  k_again: { value: 0.08, min: 0, max: 0.5, step: 0.01 }, // patience it costs to ask again (0 to 1)
  cobb_patience: { value: 46, min: 10, max: 160, step: 1 }, // seconds a customer waits, day 1
  cobb_patience_step: { value: 0.5, min: 0, max: 3, step: 0.05 }, // fewer seconds each day
  dot_patience: { value: 48, min: 10, max: 160, step: 1 }, // seconds a customer waits, day 1
  dot_patience_step: { value: 0.5, min: 0, max: 3, step: 0.05 }, // fewer seconds each day
  layla_patience: { value: 44, min: 10, max: 160, step: 1 }, // seconds a customer waits, day 1
  layla_patience_step: { value: 0.45, min: 0, max: 3, step: 0.05 }, // fewer seconds each day
  luo_patience: { value: 50, min: 10, max: 160, step: 1 }, // seconds a customer waits, day 1
  luo_patience_step: { value: 0.5, min: 0, max: 3, step: 0.05 }, // fewer seconds each day
  sora_patience: { value: 50, min: 10, max: 160, step: 1 }, // seconds a customer waits, day 1
  sora_patience_step: { value: 0.5, min: 0, max: 3, step: 0.05 }, // fewer seconds each day
  // Cobb's greenhouse
  cobb_grow: { value: 0.55, min: 0.1, max: 2, step: 0.05 }, // times each seed's own growing seconds
  cobb_ripe: { value: 13, min: 3, max: 60, step: 1 }, // seconds a plant stays fresh
  cobb_tired: { value: 8, min: 2, max: 60, step: 1 }, // seconds more before it is lost
  cobb_pick: { value: 2, min: 1, max: 6, step: 1 }, // portions from one bed
  cobb_soil: { value: 0.12, min: 0, max: 0.4, step: 0.01 }, // faster growing per Better soil level
  cobb_frost: { value: 1.5, min: 1, max: 3, step: 0.1 }, // times slower in a cold snap
  cobb_snail: { value: 3.5, min: 0.5, max: 30, step: 0.5 }, // seconds between snails
  cobb_snail_eats: { value: 4, min: 1, max: 20, step: 0.5 }, // seconds until a snail has eaten the bed
  // Marisol's line
  marisol_gap: { value: 6.5, min: 2, max: 20, step: 0.25 }, // seconds between customers, day 1
  marisol_gap_step: { value: 0.1, min: 0, max: 0.4, step: 0.01 }, // fewer each day
  marisol_cross: { value: 23, min: 8, max: 60, step: 1 }, // seconds a customer takes to pass, day 1
  marisol_cross_step: { value: 0.3, min: 0, max: 1, step: 0.05 }, // fewer each day
  marisol_belt: { value: 0.07, min: 0, max: 0.3, step: 0.01 }, // slower per Smoother line level
  marisol_rope: { value: 0.08, min: 0, max: 0.3, step: 0.01 }, // more space per Queue ropes level
  marisol_minds: { value: 0.2, min: 0, max: 1, step: 0.05 }, // share who change their mind, from day 4
  marisol_whistle: { value: 12, min: 4, max: 60, step: 1 }, // seconds between whistles
  marisol_express: { value: 1.9, min: 1, max: 4, step: 0.1 }, // times faster while it blows
  marisol_catch: { value: 64, min: 20, max: 150, step: 2 }, // how near a throw must land to a bowl
  // Dot's pots
  dot_bowls: { value: 9, min: 2, max: 20, step: 1 }, // bowls in a pot
  dot_deep: { value: 3, min: 0, max: 10, step: 1 }, // more per Bigger pots level
  dot_thicken: { value: 0.007, min: 0, max: 0.1, step: 0.001 }, // how fast soup thickens, a second
  dot_stick: { value: 0.019, min: 0, max: 0.2, step: 0.001 }, // how fast soup sticks, a second
  dot_heavy: { value: 0.15, min: 0, max: 0.4, step: 0.01 }, // slower sticking per Heavy pots level
  dot_brew: { value: 6, min: 1, max: 40, step: 1 }, // seconds a new pot needs
  dot_age: { value: 0.12, min: 0, max: 0.5, step: 0.01 }, // more tip for each day a pot has kept going
  dot_pour: { value: 1.1, min: 0.2, max: 5, step: 0.1 }, // bowls the ladle pours in a second
  // Layla's table
  layla_drift: { value: 11, min: 0, max: 90, step: 1 }, // degrees a second the turning table creeps
  layla_eat: { value: 0.4, min: 0.1, max: 3, step: 0.05 }, // seconds a dish must rest in front of a guest
  layla_change: { value: 9, min: 3, max: 60, step: 1 }, // seconds until a guest changes their mind
  layla_band: { value: 0.12, min: 0, max: 0.5, step: 0.01 }, // more patience per Live music level
  layla_cards: { value: 0.4, min: 0, max: 1, step: 0.05 }, // more tip per Name cards level, when guests eat together
  // Luo Min's wok
  luo_cook: { value: 0.55, min: 0.1, max: 3, step: 0.05 }, // seconds over full fire for each flame, a side
  luo_burn: { value: 2.3, min: 1.2, max: 6, step: 0.1 }, // times done when a side burns
  luo_iron: { value: 0.15, min: 0, max: 0.4, step: 0.01 }, // slower burning per Seasoned wok level
  luo_burner: { value: 0.1, min: 0, max: 0.4, step: 0.01 }, // faster cooking per Bigger burner level
  luo_flick: { value: 620, min: 100, max: 3000, step: 20 }, // how fast a flick must be to toss
  luo_catch: { value: 122, min: 40, max: 300, step: 2 }, // how wide the wok catches
  luo_gust: { value: 4, min: 1, max: 30, step: 0.5 }, // seconds between gusts on a windy day
  // Sora's stage
  sora_land: { value: 0.45, min: 0.1, max: 2, step: 0.05 }, // seconds before landing that the lid can catch food
  sora_lid: { value: 0.09, min: 0, max: 0.5, step: 0.01 }, // more seconds per Heavier lid level
  sora_beat: { value: 0.12, min: 0.02, max: 0.4, step: 0.01 }, // seconds from the beat that still count as on it
  sora_drum: { value: 0.3, min: 0, max: 1, step: 0.05 }, // more tip per Drum roll level, on the beat
  sora_slow: { value: 1.35, min: 1, max: 3, step: 0.05 }, // times longer in the air on a cold stage
  sora_vanish: { value: 7, min: 2, max: 40, step: 1 }, // seconds between vanishings
  // The cozy side of the shop (cozy.js)
  toss_shakes: { value: 5, min: 1, max: 20, step: 1 }, // shakes of the bowl until it is tossed
  toss_swing: { value: 42, min: 10, max: 160, step: 2 }, // how far one shake must go
  toss_wild: { value: 0.07, min: 0, max: 0.4, step: 0.01 }, // seconds between shakes below which food only flies about
  toss_tip: { value: 0.35, min: 0, max: 2, step: 0.05 }, // more tip for a fully tossed bowl
  pour_cells: { value: 11, min: 1, max: 24, step: 1 }, // patches of the bowl a good zigzag reaches
  pour_max: { value: 1100, min: 200, max: 4000, step: 50 }, // how long a line of dressing one squeeze gives
  pour_tip: { value: 0.25, min: 0, max: 2, step: 0.05 }, // more tip for dressing everywhere
  recipe_found: { value: 10, min: 0, max: 100, step: 1 }, // dollars for finding a named bowl
  recipe_bonus: { value: 0.25, min: 0, max: 2, step: 0.05 }, // more pay for a bowl ordered by name
  recipe_share: { value: 0.05, min: 0, max: 0.5, step: 0.01 }, // chance of an order by name, for each name you know
  recipe_max: { value: 0.22, min: 0, max: 1, step: 0.01 }, // the most that chance can be
  recipe_hidden: { value: 0.09, min: 0, max: 1, step: 0.01 }, // chance an order is secretly a named bowl you have not found
  guest_share: { value: 0.16, min: 0, max: 1, step: 0.02 }, // chance a customer is somebody who came in for your decor
  guest_tip: { value: 2, min: 1, max: 5, step: 0.25 }, // times the tip they leave
  notice_share: { value: 0.45, min: 0, max: 1, step: 0.05 }, // chance a regular mentions your decor
  cat_day: { value: 3, min: 1, max: 24, step: 1 }, // the day the cat turns up
  cat_every: { value: 20, min: 4, max: 90, step: 1 }, // seconds between its visits
  cat_nap: { value: 15, min: 3, max: 60, step: 1 }, // seconds it stays on a tray by itself
  cat_tray: { value: 0.55, min: 0, max: 1, step: 0.05 }, // chance it picks a tray over the counter
  cat_pets: { value: 2, min: 1, max: 6, step: 1 }, // pets until it gets off a tray
  cat_calm: { value: 0.08, min: 0, max: 0.5, step: 0.01 }, // patience the front customer gets back from watching you pet it
  cat_chase: { value: 0.5, min: 0, max: 1, step: 0.05 }, // chance it chases Sir Crispin off
  sit_time: { value: 42, min: 5, max: 180, step: 1 }, // seconds a happy regular stays at a table
  chat_time: { value: 2.3, min: 0.8, max: 8, step: 0.1 }, // seconds each line at a table is up
  pals_pull: { value: 0.6, min: 0, max: 1, step: 0.05 }, // chance the next customer is someone a seated regular is getting to know
  pals_gift: { value: 15, min: 0, max: 100, step: 1 }, // dollars two new friends leave
  pals_favour: { value: 3, min: 0, max: 20, step: 0.5 }, // and how much of the street they bring
  // After the ten files: one bad day, the fight, and doing Dev's job
  scare_day: { value: 95, min: 30, max: 240, step: 5 }, // seconds the corrupted day is open
  scare_customers: { value: 9, min: 3, max: 20, step: 1 }, // people who come in on it
  scare_patience: { value: 1.3, min: 0.5, max: 4, step: 0.05 }, // times longer they wait
  scare_tiles: { value: 12, min: 4, max: 24, step: 1 }, // squares of your kitchen he has to break to win
  scare_mend: { value: 2, min: 0, max: 12, step: 1 }, // squares put back before rounds two and three
  rot_most: { value: 1, min: 0, max: 1.5, step: 0.05 }, // how broken the game looks at its worst
  rot_creep: { value: 4, min: 1, max: 30, step: 1 }, // times a second the damage moves
  rot_job: { value: 0.8, min: 0, max: 1.5, step: 0.05 }, // and by the end of the days you do his job
  swat_reach: { value: 74, min: 20, max: 200, step: 2 }, // how near a swipe has to pass to his hand or arm to knock it away
  last_slow: { value: 30, min: 6, max: 120, step: 1 }, // round one: seconds before he takes a square for waiting
  last_slow_fed: { value: 12, min: 0, max: 60, step: 1 }, // and how much sooner if he was fed all day
  giant_hits: { value: 9, min: 2, max: 40, step: 1 }, // round two: throws that land before he falls apart
  giant_hits_fed: { value: 6, min: 0, max: 30, step: 1 }, // and how many more if he was fed all day
  giant_grab: { value: 3.4, min: 0.6, max: 12, step: 0.1 }, // seconds between his grabs at the start
  giant_grab_end: { value: 1.9, min: 0.4, max: 12, step: 0.1 }, // and near the end
  giant_reach: { value: 2.1, min: 0.5, max: 8, step: 0.1 }, // seconds a hand takes to reach a tray
  giant_pieces: { value: 3, min: 1, max: 10, step: 1 }, // throws from one chopped item
  giant_mouth: { value: 5.5, min: 1, max: 30, step: 0.25 }, // seconds between the times he opens his mouth
  giant_open: { value: 1.7, min: 0.3, max: 8, step: 0.1 }, // seconds it stays open; food thrown then feeds him
  trash_pop: { value: 5.6, min: 1, max: 20, step: 0.1 }, // round three: seconds between his windows
  trash_pop_fed: { value: 1, min: 0, max: 8, step: 0.1 }, // and how much sooner if he was fed all day
  trash_many: { value: 7, min: 2, max: 20, step: 1 }, // this many windows open and squares start to break
  trash_thief: { value: 15, min: 2, max: 60, step: 0.5 }, // seconds between the times his hand takes a file back out
  trash_grip: { value: 1.8, min: 0.3, max: 6, step: 0.1 }, // seconds you can hold the last file, the first time
  alone_portions: { value: 2, min: 0, max: 8, step: 1 }, // with Dev gone: more portions from everything you chop
  alone_prep: { value: 22, min: 0, max: 90, step: 1 }, // seconds before the first customer
  alone_wait: { value: 1.35, min: 1, max: 4, step: 0.05 }, // times longer customers wait
  job_day: { value: 48, min: 15, max: 180, step: 1 }, // doing Dev's job: seconds the doors are open
  job_customers: { value: 5, min: 2, max: 20, step: 1 }, // customers on his day 1
  job_customers_step: { value: 0.17, min: 0, max: 2, step: 0.01 }, // more each day
  job_prep: { value: 16, min: 0, max: 90, step: 1 }, // seconds to fill the trays before he comes in
  job_left: { value: 2, min: 0, max: 8, step: 1 }, // portions each tray starts with
  job_portions: { value: 2, min: 0, max: 8, step: 1 }, // more portions from everything you chop
  job_hand: { value: 0.8, min: 0.1, max: 4, step: 0.05 }, // seconds he takes to put one thing in a bowl
  job_wait: { value: 1.3, min: 0.5, max: 4, step: 0.05 }, // times longer his customers wait
  job_guess: { value: 0.1, min: 0, max: 0.6, step: 0.01 }, // patience a wrong answer to his riddle costs
  job_look: { value: 8, min: 2, max: 40, step: 0.5 }, // seconds between his looks into the kitchen
  job_stare: { value: 2.6, min: 0.5, max: 10, step: 0.1 }, // seconds a look lasts
  // Life: how people move and talk. For show only
  life: { value: 1, min: 0, max: 3, step: 0.1 }, // how much people sway, lean and breathe; 0 is still
  talk_speed: { value: 44, min: 10, max: 120, step: 2 }, // letters a second in a conversation
  talk_pause: { value: 0.22, min: 0, max: 1, step: 0.02 }, // seconds of breath after a sentence
  // Sound
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  music: { value: 0.35, min: 0, max: 1, step: 0.05 },
};
