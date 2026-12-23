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
  // Sound
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  music: { value: 0.35, min: 0, max: 1, step: 0.05 },
};
