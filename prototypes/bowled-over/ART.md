# Bowled Over: the art list

To replace a picture, save yours over the same filename in `assets/art/` and reload the game.
Nothing else has to change.

- PNG, transparent background (only the `bg_` pictures fill their whole frame).
- Keep each picture's shape (width to height). The size below is a good one; bigger works too.
- People are busts that touch the bottom edge: the counter hides the rest. Draw the same person
  in all three moods, in the same place in the frame.
- **Talking.** `assets/art/faces/` holds see-through pictures the game lays over a person, the same size as
  theirs (300 x 380 shape): `dev_ok_talk1` (a small word), `_talk2` (a big word), `_talk3` (an "oh") for each of
  the three moods, `_blink` for each mood, and `dev_ok_look` (a glance to one side). If you replace someone's
  picture, replace their files in `faces/` too, or delete them: their mouth then just stays still. A frame
  can be the whole person, or only the mouth or eyes on a transparent background.
- **Hands.** `dev_open.png` and `dev_point.png` slide up beside a person when they talk.
- **The two at the end.** `notdev_*` is Dev after he stops pretending; `you_*` is you in his green sweater. The
  pixel smiles, pink squares and missing pieces of his face are laid on by the game, over whatever picture is there.
- **Decorations.** `wall_*` is a see-through sheet laid over `bg_shop` (paint only the wall). `lamp_*` hangs from its
  top edge, `plant_*` stands on its bottom edge, `poster_*` is centred. The `_plain` ones are there from day 1.
- **The cat.** `cat_sit`, `cat_happy`, `cat_walk1`, `cat_walk2` (two steps, facing left), and `cat_curl`, `cat_wake` from above.
- The shop is stacked back to front: `bg_shop`, your wallpaper, `megaleaf`, `window_frame`, `shop_tables`, the
  customers, `counter`. Keep the empty parts of each one transparent.
- The kitchen (`bg_kitchen`, `bin_top`, `bin_lid`, `bowl_top`, `board_round`) is seen from straight above.
- Style to match: hand-drawn 2D cartoon, wobbly dark-brown ink outlines, exaggerated faces, flat
  colour with one hard shadow. Your shop is warm wood and leafy greens; MegaLeaf is cold teal and white.

| File | Size | What it is |
|---|---|---|
| `gran_happy.png` | 600 x 760 | Gran, bust, happy, cut off at the bottom edge |
| `gran_ok.png` | 600 x 760 | Gran, bust, neutral, cut off at the bottom edge |
| `gran_mad.png` | 600 x 760 | Gran, bust, angry, cut off at the bottom edge |
| `gym_happy.png` | 600 x 760 | Rex, bust, happy, cut off at the bottom edge |
| `gym_ok.png` | 600 x 760 | Rex, bust, neutral, cut off at the bottom edge |
| `gym_mad.png` | 600 x 760 | Rex, bust, angry, cut off at the bottom edge |
| `teen_happy.png` | 600 x 760 | Milo, bust, happy, cut off at the bottom edge |
| `teen_ok.png` | 600 x 760 | Milo, bust, neutral, cut off at the bottom edge |
| `teen_mad.png` | 600 x 760 | Milo, bust, angry, cut off at the bottom edge |
| `suit_happy.png` | 600 x 760 | Ms. Park, bust, happy, cut off at the bottom edge |
| `suit_ok.png` | 600 x 760 | Ms. Park, bust, neutral, cut off at the bottom edge |
| `suit_mad.png` | 600 x 760 | Ms. Park, bust, angry, cut off at the bottom edge |
| `kid_happy.png` | 600 x 760 | Pip, bust, happy, cut off at the bottom edge |
| `kid_ok.png` | 600 x 760 | Pip, bust, neutral, cut off at the bottom edge |
| `kid_mad.png` | 600 x 760 | Pip, bust, angry, cut off at the bottom edge |
| `beard_happy.png` | 600 x 760 | Gus, bust, happy, cut off at the bottom edge |
| `beard_ok.png` | 600 x 760 | Gus, bust, neutral, cut off at the bottom edge |
| `beard_mad.png` | 600 x 760 | Gus, bust, angry, cut off at the bottom edge |
| `punk_happy.png` | 600 x 760 | Vex, bust, happy, cut off at the bottom edge |
| `punk_ok.png` | 600 x 760 | Vex, bust, neutral, cut off at the bottom edge |
| `punk_mad.png` | 600 x 760 | Vex, bust, angry, cut off at the bottom edge |
| `farmer_happy.png` | 600 x 760 | June, bust, happy, cut off at the bottom edge |
| `farmer_ok.png` | 600 x 760 | June, bust, neutral, cut off at the bottom edge |
| `farmer_mad.png` | 600 x 760 | June, bust, angry, cut off at the bottom edge |
| `rabbit_happy.png` | 600 x 760 | Harold, bust, happy, cut off at the bottom edge |
| `rabbit_ok.png` | 600 x 760 | Harold, bust, neutral, cut off at the bottom edge |
| `rabbit_mad.png` | 600 x 760 | Harold, bust, angry, cut off at the bottom edge |
| `influ_happy.png` | 600 x 760 | Bree, bust, happy, cut off at the bottom edge |
| `influ_ok.png` | 600 x 760 | Bree, bust, neutral, cut off at the bottom edge |
| `influ_mad.png` | 600 x 760 | Bree, bust, angry, cut off at the bottom edge |
| `stranger_happy.png` | 600 x 760 | The Stranger, bust, happy, cut off at the bottom edge |
| `stranger_ok.png` | 600 x 760 | The Stranger, bust, neutral, cut off at the bottom edge |
| `stranger_mad.png` | 600 x 760 | The Stranger, bust, angry, cut off at the bottom edge |
| `inspector_happy.png` | 600 x 760 | Inspector, bust, happy, cut off at the bottom edge |
| `inspector_ok.png` | 600 x 760 | Inspector, bust, neutral, cut off at the bottom edge |
| `inspector_mad.png` | 600 x 760 | Inspector, bust, angry, cut off at the bottom edge |
| `dev_happy.png` | 600 x 760 | Dev, bust, happy, cut off at the bottom edge |
| `dev_ok.png` | 600 x 760 | Dev, bust, neutral, cut off at the bottom edge |
| `dev_mad.png` | 600 x 760 | Dev, bust, angry, cut off at the bottom edge |
| `blaine_happy.png` | 600 x 760 | Blaine, bust, happy, cut off at the bottom edge |
| `blaine_ok.png` | 600 x 760 | Blaine, bust, neutral, cut off at the bottom edge |
| `blaine_mad.png` | 600 x 760 | Blaine, bust, angry, cut off at the bottom edge |
| `crispin_happy.png` | 600 x 760 | Sir Crispin, bust, happy, cut off at the bottom edge |
| `crispin_ok.png` | 600 x 760 | Sir Crispin, bust, neutral, cut off at the bottom edge |
| `crispin_mad.png` | 600 x 760 | Sir Crispin, bust, angry, cut off at the bottom edge |
| `cobb_happy.png` | 600 x 760 | Cobb, bust, happy, cut off at the bottom edge |
| `cobb_ok.png` | 600 x 760 | Cobb, bust, neutral, cut off at the bottom edge |
| `cobb_mad.png` | 600 x 760 | Cobb, bust, angry, cut off at the bottom edge |
| `raw_lettuce.png` | 840 x 380 | lettuce, whole, lying left to right |
| `piece_lettuce.png` | 240 x 180 | lettuce, a small handful of cut pieces |
| `raw_tomato.png` | 840 x 380 | tomato, whole, lying left to right |
| `piece_tomato.png` | 240 x 180 | tomato, a small handful of cut pieces |
| `raw_cucumber.png` | 840 x 380 | cucumber, whole, lying left to right |
| `piece_cucumber.png` | 240 x 180 | cucumber, a small handful of cut pieces |
| `raw_crouton.png` | 840 x 380 | croutons (a baguette when whole), whole, lying left to right |
| `piece_crouton.png` | 240 x 180 | croutons (a baguette when whole), a small handful of cut pieces |
| `raw_carrot.png` | 840 x 380 | carrot, whole, lying left to right |
| `piece_carrot.png` | 240 x 180 | carrot, a small handful of cut pieces |
| `raw_avocado.png` | 840 x 380 | avocado, whole, lying left to right |
| `piece_avocado.png` | 240 x 180 | avocado, a small handful of cut pieces |
| `raw_feta.png` | 840 x 380 | feta, whole, lying left to right |
| `piece_feta.png` | 240 x 180 | feta, a small handful of cut pieces |
| `raw_onion.png` | 840 x 380 | red onion, whole, lying left to right |
| `piece_onion.png` | 240 x 180 | red onion, a small handful of cut pieces |
| `raw_chicken.png` | 840 x 380 | grilled chicken, whole, lying left to right |
| `piece_chicken.png` | 240 x 180 | grilled chicken, a small handful of cut pieces |
| `raw_steak.png` | 840 x 380 | grilled steak, whole, lying left to right |
| `piece_steak.png` | 240 x 180 | grilled steak, a small handful of cut pieces |
| `raw_kale.png` | 840 x 380 | kale, whole, lying left to right |
| `piece_kale.png` | 240 x 180 | kale, a small handful of cut pieces |
| `raw_egg.png` | 840 x 380 | boiled egg, whole, lying left to right |
| `piece_egg.png` | 240 x 180 | boiled egg, a small handful of cut pieces |
| `raw_strawberry.png` | 840 x 380 | strawberry, whole, lying left to right |
| `piece_strawberry.png` | 240 x 180 | strawberry, a small handful of cut pieces |
| `bottle_ranch.png` | 240 x 420 | ranch dressing, a squeeze bottle |
| `bottle_vinaigrette.png` | 240 x 420 | vinaigrette, a glass bottle of oil and vinegar |
| `drizzle_ranch.png` | 400 x 180 | ranch drizzled in a zigzag, to lie on top of a bowl |
| `piece_ranch.png` | 240 x 180 | ranch, a small splash, for the order bubble |
| `drizzle_vinaigrette.png` | 400 x 180 | vinaigrette drizzled in a zigzag, to lie on top of a bowl |
| `piece_vinaigrette.png` | 240 x 180 | vinaigrette, a small splash, for the order bubble |
| `grill_chicken_raw.png` | 840 x 380 | chicken, raw, as it goes on the grill (same outline as raw_chicken, which is the cooked one) |
| `grill_chicken_burnt.png` | 840 x 380 | chicken, burnt (same outline as raw_chicken) |
| `grill_steak_raw.png` | 840 x 380 | steak, raw, as it goes on the grill (same outline as raw_steak, which is the cooked one) |
| `grill_steak_burnt.png` | 840 x 380 | steak, burnt (same outline as raw_steak) |
| `bowl_back.png` | 560 x 180 | the bowl: its far rim and inside (food goes on top of this) |
| `bowl_front.png` | 560 x 260 | the bowl: its near rim and body (drawn over the food) |
| `bin.png` | 232 x 184 | an ingredient tray, empty |
| `board.png` | 1280 x 540 | the cutting board |
| `knife.png` | 220 x 520 | the kitchen knife, point down |
| `coin.png` | 120 x 120 | a coin |
| `avocado_stolen.png` | 128 x 96 | a stolen avocado with a teal MegaLeaf sticker: one hides in the shop each day |
| `padlock.png` | 160 x 180 | a padlock, on a tray MegaLeaf has emptied |
| `note.png` | 120 x 140 | a teal music note from the MegaLeaf jingle |
| `logo_bowl.png` | 1040 x 700 | the title bowl, tipped, with salad flying out |
| `bg_shop.png` | 2560 x 1440 | inside your shop, looking from the counter to the street: door on the left, a big window (the street shows at x 384-1164, y 130-372), tiled floor |
| `window_frame.png` | 1600 x 532 | the big shop window: frame, one upright bar and a neon bowl; the panes are open (20-214 and 234-780 across, 14-240 down) |
| `shop_tables.png` | 2560 x 840 | your tables and chairs, smaller toward the back (its top edge sits at y 240 in the room) |
| `megaleaf.png` | 600 x 440 | the MegaLeaf shop across the street: cold teal and white |
| `megaleaf_soon.png` | 600 x 440 | the MegaLeaf shop before it opens, boarded up |
| `counter.png` | 2560 x 500 | your counter from behind, with the register and tip jar standing on it (the wooden top starts 130 down) |
| `bg_kitchen.png` | 2560 x 1440 | your kitchen worktop from straight above: pale tiles on the left, a steel frame for three rows of five trays, with Dev and the grill under them, on the right (from x 606) |
| `bin_top.png` | 252 x 256 | an ingredient tray from straight above, empty |
| `bin_lid.png` | 252 x 316 | a closed steel lid, over a tray you have not unlocked yet |
| `grill.png` | 652 x 316 | the grill from straight above, hot and empty: room for one piece of meat on the left, a plain steel shelf on the right (from x 216) |
| `grill_lid.png` | 652 x 316 | the grill with its lid down, before you have any meat |
| `board_round.png` | 1000 x 780 | a round wooden serving board with its handle to the left, from above (the bowl stands on it) |
| `bowl_top.png` | 720 x 720 | the bowl from straight above, empty |
| `bg_street.png` | 2560 x 1440 | the street at dusk: your warm shop on the left, MegaLeaf on the right |
| `bg_avocados.png` | 2560 x 1440 | Blaine's avocado room at MegaLeaf: a cold teal vault, avocados to the ceiling, one on a velvet cushion |
| `bg_parking.png` | 2560 x 1440 | the ending Dev drew in ten seconds, in marker on lined paper: a parking lot with one sad car (the game writes the words) |
| `bg_arena.png` | 2560 x 880 | the cook-off: a stage in the street with a crowd and bunting |
| `bg_legion.png` | 2560 x 1440 | the Legion of Bowls: five hooded figures and one empty chair (second from the left) at a round table, lit from above |
| `marisol_happy.png` | 600 x 760 | Marisol (Chapter 2), bust, happy, cut off at the bottom edge |
| `marisol_ok.png` | 600 x 760 | Marisol (Chapter 2), bust, neutral, cut off at the bottom edge |
| `marisol_mad.png` | 600 x 760 | Marisol (Chapter 2), bust, angry, cut off at the bottom edge |
| `dot_happy.png` | 600 x 760 | Dot (Chapter 2), bust, happy, cut off at the bottom edge |
| `dot_ok.png` | 600 x 760 | Dot (Chapter 2), bust, neutral, cut off at the bottom edge |
| `dot_mad.png` | 600 x 760 | Dot (Chapter 2), bust, angry, cut off at the bottom edge |
| `layla_happy.png` | 600 x 760 | Layla (Chapter 2), bust, happy, cut off at the bottom edge |
| `layla_ok.png` | 600 x 760 | Layla (Chapter 2), bust, neutral, cut off at the bottom edge |
| `layla_mad.png` | 600 x 760 | Layla (Chapter 2), bust, angry, cut off at the bottom edge |
| `luo_happy.png` | 600 x 760 | Luo Min (Chapter 2), bust, happy, cut off at the bottom edge |
| `luo_ok.png` | 600 x 760 | Luo Min (Chapter 2), bust, neutral, cut off at the bottom edge |
| `luo_mad.png` | 600 x 760 | Luo Min (Chapter 2), bust, angry, cut off at the bottom edge |
| `sora_happy.png` | 600 x 760 | Sora (Chapter 2), bust, happy, cut off at the bottom edge |
| `sora_ok.png` | 600 x 760 | Sora (Chapter 2), bust, neutral, cut off at the bottom edge |
| `sora_mad.png` | 600 x 760 | Sora (Chapter 2), bust, angry, cut off at the bottom edge |
| `hiker_happy.png` | 600 x 760 | Wren (Chapter 2), bust, happy, cut off at the bottom edge |
| `hiker_ok.png` | 600 x 760 | Wren (Chapter 2), bust, neutral, cut off at the bottom edge |
| `hiker_mad.png` | 600 x 760 | Wren (Chapter 2), bust, angry, cut off at the bottom edge |
| `biker_happy.png` | 600 x 760 | Tank (Chapter 2), bust, happy, cut off at the bottom edge |
| `biker_ok.png` | 600 x 760 | Tank (Chapter 2), bust, neutral, cut off at the bottom edge |
| `biker_mad.png` | 600 x 760 | Tank (Chapter 2), bust, angry, cut off at the bottom edge |
| `painter_happy.png` | 600 x 760 | Opal (Chapter 2), bust, happy, cut off at the bottom edge |
| `painter_ok.png` | 600 x 760 | Opal (Chapter 2), bust, neutral, cut off at the bottom edge |
| `painter_mad.png` | 600 x 760 | Opal (Chapter 2), bust, angry, cut off at the bottom edge |
| `ranger_happy.png` | 600 x 760 | Hollis (Chapter 2), bust, happy, cut off at the bottom edge |
| `ranger_ok.png` | 600 x 760 | Hollis (Chapter 2), bust, neutral, cut off at the bottom edge |
| `ranger_mad.png` | 600 x 760 | Hollis (Chapter 2), bust, angry, cut off at the bottom edge |
| `mail_happy.png` | 600 x 760 | Ines (Chapter 2), bust, happy, cut off at the bottom edge |
| `mail_ok.png` | 600 x 760 | Ines (Chapter 2), bust, neutral, cut off at the bottom edge |
| `mail_mad.png` | 600 x 760 | Ines (Chapter 2), bust, angry, cut off at the bottom edge |
| `fixer_happy.png` | 600 x 760 | Toño (Chapter 2), bust, happy, cut off at the bottom edge |
| `fixer_ok.png` | 600 x 760 | Toño (Chapter 2), bust, neutral, cut off at the bottom edge |
| `fixer_mad.png` | 600 x 760 | Toño (Chapter 2), bust, angry, cut off at the bottom edge |
| `nurse2_happy.png` | 600 x 760 | Paloma (Chapter 2), bust, happy, cut off at the bottom edge |
| `nurse2_ok.png` | 600 x 760 | Paloma (Chapter 2), bust, neutral, cut off at the bottom edge |
| `nurse2_mad.png` | 600 x 760 | Paloma (Chapter 2), bust, angry, cut off at the bottom edge |
| `abuelo_happy.png` | 600 x 760 | Don Chuy (Chapter 2), bust, happy, cut off at the bottom edge |
| `abuelo_ok.png` | 600 x 760 | Don Chuy (Chapter 2), bust, neutral, cut off at the bottom edge |
| `abuelo_mad.png` | 600 x 760 | Don Chuy (Chapter 2), bust, angry, cut off at the bottom edge |
| `nurse_happy.png` | 600 x 760 | Renee (Chapter 2), bust, happy, cut off at the bottom edge |
| `nurse_ok.png` | 600 x 760 | Renee (Chapter 2), bust, neutral, cut off at the bottom edge |
| `nurse_mad.png` | 600 x 760 | Renee (Chapter 2), bust, angry, cut off at the bottom edge |
| `cabbie_happy.png` | 600 x 760 | Sal (Chapter 2), bust, happy, cut off at the bottom edge |
| `cabbie_ok.png` | 600 x 760 | Sal (Chapter 2), bust, neutral, cut off at the bottom edge |
| `cabbie_mad.png` | 600 x 760 | Sal (Chapter 2), bust, angry, cut off at the bottom edge |
| `plow_happy.png` | 600 x 760 | Moose (Chapter 2), bust, happy, cut off at the bottom edge |
| `plow_ok.png` | 600 x 760 | Moose (Chapter 2), bust, neutral, cut off at the bottom edge |
| `plow_mad.png` | 600 x 760 | Moose (Chapter 2), bust, angry, cut off at the bottom edge |
| `sleepless_happy.png` | 600 x 760 | Edith (Chapter 2), bust, happy, cut off at the bottom edge |
| `sleepless_ok.png` | 600 x 760 | Edith (Chapter 2), bust, neutral, cut off at the bottom edge |
| `sleepless_mad.png` | 600 x 760 | Edith (Chapter 2), bust, angry, cut off at the bottom edge |
| `groom_happy.png` | 600 x 760 | Karim (Chapter 2), bust, happy, cut off at the bottom edge |
| `groom_ok.png` | 600 x 760 | Karim (Chapter 2), bust, neutral, cut off at the bottom edge |
| `groom_mad.png` | 600 x 760 | Karim (Chapter 2), bust, angry, cut off at the bottom edge |
| `florist_happy.png` | 600 x 760 | Yara (Chapter 2), bust, happy, cut off at the bottom edge |
| `florist_ok.png` | 600 x 760 | Yara (Chapter 2), bust, neutral, cut off at the bottom edge |
| `florist_mad.png` | 600 x 760 | Yara (Chapter 2), bust, angry, cut off at the bottom edge |
| `uncle_happy.png` | 600 x 760 | Uncle Fadi (Chapter 2), bust, happy, cut off at the bottom edge |
| `uncle_ok.png` | 600 x 760 | Uncle Fadi (Chapter 2), bust, neutral, cut off at the bottom edge |
| `uncle_mad.png` | 600 x 760 | Uncle Fadi (Chapter 2), bust, angry, cut off at the bottom edge |
| `violin_happy.png` | 600 x 760 | Noor (Chapter 2), bust, happy, cut off at the bottom edge |
| `violin_ok.png` | 600 x 760 | Noor (Chapter 2), bust, neutral, cut off at the bottom edge |
| `violin_mad.png` | 600 x 760 | Noor (Chapter 2), bust, angry, cut off at the bottom edge |
| `camera_happy.png` | 600 x 760 | Qiang (Chapter 2), bust, happy, cut off at the bottom edge |
| `camera_ok.png` | 600 x 760 | Qiang (Chapter 2), bust, neutral, cut off at the bottom edge |
| `camera_mad.png` | 600 x 760 | Qiang (Chapter 2), bust, angry, cut off at the bottom edge |
| `courier_happy.png` | 600 x 760 | Xiaoyu (Chapter 2), bust, happy, cut off at the bottom edge |
| `courier_ok.png` | 600 x 760 | Xiaoyu (Chapter 2), bust, neutral, cut off at the bottom edge |
| `courier_mad.png` | 600 x 760 | Xiaoyu (Chapter 2), bust, angry, cut off at the bottom edge |
| `brolly_happy.png` | 600 x 760 | Mr. Fan (Chapter 2), bust, happy, cut off at the bottom edge |
| `brolly_ok.png` | 600 x 760 | Mr. Fan (Chapter 2), bust, neutral, cut off at the bottom edge |
| `brolly_mad.png` | 600 x 760 | Mr. Fan (Chapter 2), bust, angry, cut off at the bottom edge |
| `runner_happy.png` | 600 x 760 | Jia (Chapter 2), bust, happy, cut off at the bottom edge |
| `runner_ok.png` | 600 x 760 | Jia (Chapter 2), bust, neutral, cut off at the bottom edge |
| `runner_mad.png` | 600 x 760 | Jia (Chapter 2), bust, angry, cut off at the bottom edge |
| `usher_happy.png` | 600 x 760 | Kei (Chapter 2), bust, happy, cut off at the bottom edge |
| `usher_ok.png` | 600 x 760 | Kei (Chapter 2), bust, neutral, cut off at the bottom edge |
| `usher_mad.png` | 600 x 760 | Kei (Chapter 2), bust, angry, cut off at the bottom edge |
| `tickets_happy.png` | 600 x 760 | Hana (Chapter 2), bust, happy, cut off at the bottom edge |
| `tickets_ok.png` | 600 x 760 | Hana (Chapter 2), bust, neutral, cut off at the bottom edge |
| `tickets_mad.png` | 600 x 760 | Hana (Chapter 2), bust, angry, cut off at the bottom edge |
| `rival_happy.png` | 600 x 760 | The Adequate Dai (Chapter 2), bust, happy, cut off at the bottom edge |
| `rival_ok.png` | 600 x 760 | The Adequate Dai (Chapter 2), bust, neutral, cut off at the bottom edge |
| `rival_mad.png` | 600 x 760 | The Adequate Dai (Chapter 2), bust, angry, cut off at the bottom edge |
| `critic_happy.png` | 600 x 760 | Ito (Chapter 2), bust, happy, cut off at the bottom edge |
| `critic_ok.png` | 600 x 760 | Ito (Chapter 2), bust, neutral, cut off at the bottom edge |
| `critic_mad.png` | 600 x 760 | Ito (Chapter 2), bust, angry, cut off at the bottom edge |
| `piece_rice.png` | 240 x 180 | white rice, a small handful (Chapter 2) |
| `piece_beans.png` | 240 x 180 | black beans, a small handful (Chapter 2) |
| `piece_corn.png` | 240 x 180 | corn, a small handful (Chapter 2) |
| `piece_salsa.png` | 240 x 180 | tomato salsa, a small handful (Chapter 2) |
| `piece_cheese.png` | 240 x 180 | grated cheese, a small handful (Chapter 2) |
| `piece_jalapeno.png` | 240 x 180 | sliced jalapeño, a small handful (Chapter 2) |
| `piece_cilantro.png` | 240 x 180 | chopped herbs, a small handful (Chapter 2) |
| `piece_sourcream.png` | 240 x 180 | sour cream, a small handful (Chapter 2) |
| `piece_hotsauce.png` | 240 x 180 | hot sauce, a small handful (Chapter 2) |
| `piece_crackers.png` | 240 x 180 | crackers, a small handful (Chapter 2) |
| `piece_cream.png` | 240 x 180 | cream, a small handful (Chapter 2) |
| `piece_lemon.png` | 240 x 180 | lemon, a small handful (Chapter 2) |
| `piece_chili.png` | 240 x 180 | red chili, a small handful (Chapter 2) |
| `piece_hummus.png` | 240 x 180 | hummus, a small handful (Chapter 2) |
| `piece_tabbouleh.png` | 240 x 180 | tabbouleh, a small handful (Chapter 2) |
| `piece_falafel.png` | 240 x 180 | falafel, a small handful (Chapter 2) |
| `piece_olives.png` | 240 x 180 | olives, a small handful (Chapter 2) |
| `piece_pita.png` | 240 x 180 | pita bread, a small handful (Chapter 2) |
| `piece_baba.png` | 240 x 180 | smoky eggplant dip, a small handful (Chapter 2) |
| `piece_dolma.png` | 240 x 180 | stuffed vine leaves, a small handful (Chapter 2) |
| `piece_beetdip.png` | 240 x 180 | beet dip, a small handful (Chapter 2) |
| `piece_halloumi.png` | 240 x 180 | grilled halloumi, a small handful (Chapter 2) |
| `piece_almonds.png` | 240 x 180 | almonds, a small handful (Chapter 2) |
| `piece_dates.png` | 240 x 180 | dates, a small handful (Chapter 2) |
| `piece_garlic.png` | 240 x 180 | garlic, a small handful (Chapter 2) |
| `piece_ginger.png` | 240 x 180 | ginger, a small handful (Chapter 2) |
| `piece_shrimp.png` | 240 x 180 | shrimp, a small handful (Chapter 2) |
| `piece_bokchoy.png` | 240 x 180 | greens, a small handful (Chapter 2) |
| `piece_mushroom.png` | 240 x 180 | mushrooms, a small handful (Chapter 2) |
| `piece_scallion.png` | 240 x 180 | scallions, a small handful (Chapter 2) |
| `piece_tofu.png` | 240 x 180 | tofu, a small handful (Chapter 2) |
| `piece_pepper.png` | 240 x 180 | bell pepper, a small handful (Chapter 2) |
| `piece_noodles.png` | 240 x 180 | ramen noodles, a small handful (Chapter 2) |
| `piece_pork.png` | 240 x 180 | braised pork, a small handful (Chapter 2) |
| `piece_fishcake.png` | 240 x 180 | swirled fish cake, a small handful (Chapter 2) |
| `piece_bamboo.png` | 240 x 180 | bamboo shoots, a small handful (Chapter 2) |
| `piece_nori.png` | 240 x 180 | seaweed, a small handful (Chapter 2) |
| `piece_soy.png` | 240 x 180 | soy broth, a small handful (Chapter 2) |
| `piece_salt.png` | 240 x 180 | salt broth, a small handful (Chapter 2) |
| `piece_miso.png` | 240 x 180 | miso broth, a small handful (Chapter 2) |
| `piece_radish.png` | 240 x 180 | radish, a small handful (Chapter 2) |
| `piece_beet.png` | 240 x 180 | beet, a small handful (Chapter 2) |
| `piece_sprout.png` | 240 x 180 | a seedling, a small handful (Chapter 2) |
| `piece_tomatosoup.png` | 240 x 180 | a bowl of tomato soup |
| `piece_noodlesoup.png` | 240 x 180 | a bowl of chicken noodle soup |
| `piece_chowder.png` | 240 x 180 | a bowl of corn chowder |
| `piece_blackbean.png` | 240 x 180 | a bowl of black bean soup |
| `piece_mushsoup.png` | 240 x 180 | a bowl of mushroom soup |
| `piece_oldpot.png` | 240 x 180 | a bowl of the pot from 1961 |
| `pot.png` | 520 x 460 | one of Dot's pots, from above, empty (the soup goes in the middle, 170 across) |
| `platter.png` | 800 x 800 | Layla's big mezze bowl from above, eight empty wedges |
| `bed.png` | 316 x 256 | a raised garden bed from above: dark soil in a wooden frame |
| `tray2.png` | 252 x 208 | a shallow steel tray from above, for Marisol's line |
| `bowl_small.png` | 340 x 340 | a small empty bowl from above, for the line |
| `ico_salt.png` | 160 x 180 | a salt shaker |
| `ico_stock.png` | 160 x 180 | a jug of stock |
| `ico_spoon.png` | 160 x 180 | a wooden spoon |
| `ico_ladle.png` | 160 x 180 | a soup ladle |
| `snail.png` | 180 x 140 | a snail, very pleased with itself |
| `flame.png` | 180 x 200 | a burner flame |
| `room_cobb.png` | 2560 x 1440 | Cobb's greenhouse, looking out from the counter: glass walls, rows of plants, dry hills outside |
| `room_marisol.png` | 2560 x 1440 | Marisol's counter in the old train station: arches, a big clock and the board (customers walk along the top half) |
| `room_dot.png` | 2560 x 1440 | Dot's all-night diner: red booths, dark windows with snow falling and a neon sign |
| `room_layla.png` | 2560 x 1440 | Layla's courtyard at dusk: arches, a fountain, strings of lights and long tables |
| `room_luo.png` | 2560 x 1440 | Luo Min's kitchen studio at the TV station: a weather map, studio lights and a small audience |
| `room_sora.png` | 2560 x 1440 | Sora's little theater, seen from the stage counter: red curtains, gold trim, rows of seats and a spotlight |
| `wok_side.png` | 800 x 380 | the wok from the side, for tossing: the food sits in the dip at the top |
| `lid.png` | 800 x 460 | Sora's silver lid, for slamming |
| `ramen_side.png` | 800 x 360 | Sora's ramen bowl from the side |
| `deck_cobb.png` | 2560 x 952 | Cobb's greenhouse bench from above: long planks and spilled soil |
| `deck_dot.png` | 2560 x 952 | Dot's kitchen from above: a steel range along the top, pale tiles below |
| `deck_layla.png` | 2560 x 952 | Layla's table from above, over the whole screen in play: a plum cloth |
| `deck_luo.png` | 2560 x 952 | Luo Min's stove from the front: studio wall tiles, and a steel stove top |
| `deck_sora.png` | 2560 x 952 | Sora's stage from the front: dark curtains, a spotlight and boards |
| `gran_open.png` | 300 x 460 | Gran's open hand, coming up from the bottom edge |
| `gran_point.png` | 300 x 460 | Gran's pointing hand, coming up from the bottom edge |
| `gym_open.png` | 300 x 460 | Rex's open hand, coming up from the bottom edge |
| `gym_point.png` | 300 x 460 | Rex's pointing hand, coming up from the bottom edge |
| `teen_open.png` | 300 x 460 | Milo's open hand, coming up from the bottom edge |
| `teen_point.png` | 300 x 460 | Milo's pointing hand, coming up from the bottom edge |
| `suit_open.png` | 300 x 460 | Ms. Park's open hand, coming up from the bottom edge |
| `suit_point.png` | 300 x 460 | Ms. Park's pointing hand, coming up from the bottom edge |
| `kid_open.png` | 300 x 460 | Pip's open hand, coming up from the bottom edge |
| `kid_point.png` | 300 x 460 | Pip's pointing hand, coming up from the bottom edge |
| `beard_open.png` | 300 x 460 | Gus's open hand, coming up from the bottom edge |
| `beard_point.png` | 300 x 460 | Gus's pointing hand, coming up from the bottom edge |
| `punk_open.png` | 300 x 460 | Vex's open hand, coming up from the bottom edge |
| `punk_point.png` | 300 x 460 | Vex's pointing hand, coming up from the bottom edge |
| `farmer_open.png` | 300 x 460 | June's open hand, coming up from the bottom edge |
| `farmer_point.png` | 300 x 460 | June's pointing hand, coming up from the bottom edge |
| `rabbit_open.png` | 300 x 460 | Harold's open hand, coming up from the bottom edge |
| `rabbit_point.png` | 300 x 460 | Harold's pointing hand, coming up from the bottom edge |
| `influ_open.png` | 300 x 460 | Bree's open hand, coming up from the bottom edge |
| `influ_point.png` | 300 x 460 | Bree's pointing hand, coming up from the bottom edge |
| `stranger_open.png` | 300 x 460 | The Stranger's open hand, coming up from the bottom edge |
| `stranger_point.png` | 300 x 460 | The Stranger's pointing hand, coming up from the bottom edge |
| `inspector_open.png` | 300 x 460 | Inspector's open hand, coming up from the bottom edge |
| `inspector_point.png` | 300 x 460 | Inspector's pointing hand, coming up from the bottom edge |
| `dev_open.png` | 300 x 460 | Dev's open hand, coming up from the bottom edge |
| `dev_point.png` | 300 x 460 | Dev's pointing hand, coming up from the bottom edge |
| `blaine_open.png` | 300 x 460 | Blaine's open hand, coming up from the bottom edge |
| `blaine_point.png` | 300 x 460 | Blaine's pointing hand, coming up from the bottom edge |
| `cobb_open.png` | 300 x 460 | Cobb's open hand, coming up from the bottom edge |
| `cobb_point.png` | 300 x 460 | Cobb's pointing hand, coming up from the bottom edge |
| `marisol_open.png` | 300 x 460 | Marisol's open hand, coming up from the bottom edge |
| `marisol_point.png` | 300 x 460 | Marisol's pointing hand, coming up from the bottom edge |
| `dot_open.png` | 300 x 460 | Dot's open hand, coming up from the bottom edge |
| `dot_point.png` | 300 x 460 | Dot's pointing hand, coming up from the bottom edge |
| `layla_open.png` | 300 x 460 | Layla's open hand, coming up from the bottom edge |
| `layla_point.png` | 300 x 460 | Layla's pointing hand, coming up from the bottom edge |
| `luo_open.png` | 300 x 460 | Luo Min's open hand, coming up from the bottom edge |
| `luo_point.png` | 300 x 460 | Luo Min's pointing hand, coming up from the bottom edge |
| `sora_open.png` | 300 x 460 | Sora's open hand, coming up from the bottom edge |
| `sora_point.png` | 300 x 460 | Sora's pointing hand, coming up from the bottom edge |
| `hiker_open.png` | 300 x 460 | Wren's open hand, coming up from the bottom edge |
| `hiker_point.png` | 300 x 460 | Wren's pointing hand, coming up from the bottom edge |
| `biker_open.png` | 300 x 460 | Tank's open hand, coming up from the bottom edge |
| `biker_point.png` | 300 x 460 | Tank's pointing hand, coming up from the bottom edge |
| `painter_open.png` | 300 x 460 | Opal's open hand, coming up from the bottom edge |
| `painter_point.png` | 300 x 460 | Opal's pointing hand, coming up from the bottom edge |
| `ranger_open.png` | 300 x 460 | Hollis's open hand, coming up from the bottom edge |
| `ranger_point.png` | 300 x 460 | Hollis's pointing hand, coming up from the bottom edge |
| `mail_open.png` | 300 x 460 | Ines's open hand, coming up from the bottom edge |
| `mail_point.png` | 300 x 460 | Ines's pointing hand, coming up from the bottom edge |
| `fixer_open.png` | 300 x 460 | Toño's open hand, coming up from the bottom edge |
| `fixer_point.png` | 300 x 460 | Toño's pointing hand, coming up from the bottom edge |
| `nurse2_open.png` | 300 x 460 | Paloma's open hand, coming up from the bottom edge |
| `nurse2_point.png` | 300 x 460 | Paloma's pointing hand, coming up from the bottom edge |
| `abuelo_open.png` | 300 x 460 | Don Chuy's open hand, coming up from the bottom edge |
| `abuelo_point.png` | 300 x 460 | Don Chuy's pointing hand, coming up from the bottom edge |
| `nurse_open.png` | 300 x 460 | Renee's open hand, coming up from the bottom edge |
| `nurse_point.png` | 300 x 460 | Renee's pointing hand, coming up from the bottom edge |
| `cabbie_open.png` | 300 x 460 | Sal's open hand, coming up from the bottom edge |
| `cabbie_point.png` | 300 x 460 | Sal's pointing hand, coming up from the bottom edge |
| `plow_open.png` | 300 x 460 | Moose's open hand, coming up from the bottom edge |
| `plow_point.png` | 300 x 460 | Moose's pointing hand, coming up from the bottom edge |
| `sleepless_open.png` | 300 x 460 | Edith's open hand, coming up from the bottom edge |
| `sleepless_point.png` | 300 x 460 | Edith's pointing hand, coming up from the bottom edge |
| `groom_open.png` | 300 x 460 | Karim's open hand, coming up from the bottom edge |
| `groom_point.png` | 300 x 460 | Karim's pointing hand, coming up from the bottom edge |
| `florist_open.png` | 300 x 460 | Yara's open hand, coming up from the bottom edge |
| `florist_point.png` | 300 x 460 | Yara's pointing hand, coming up from the bottom edge |
| `uncle_open.png` | 300 x 460 | Uncle Fadi's open hand, coming up from the bottom edge |
| `uncle_point.png` | 300 x 460 | Uncle Fadi's pointing hand, coming up from the bottom edge |
| `violin_open.png` | 300 x 460 | Noor's open hand, coming up from the bottom edge |
| `violin_point.png` | 300 x 460 | Noor's pointing hand, coming up from the bottom edge |
| `camera_open.png` | 300 x 460 | Qiang's open hand, coming up from the bottom edge |
| `camera_point.png` | 300 x 460 | Qiang's pointing hand, coming up from the bottom edge |
| `courier_open.png` | 300 x 460 | Xiaoyu's open hand, coming up from the bottom edge |
| `courier_point.png` | 300 x 460 | Xiaoyu's pointing hand, coming up from the bottom edge |
| `brolly_open.png` | 300 x 460 | Mr. Fan's open hand, coming up from the bottom edge |
| `brolly_point.png` | 300 x 460 | Mr. Fan's pointing hand, coming up from the bottom edge |
| `runner_open.png` | 300 x 460 | Jia's open hand, coming up from the bottom edge |
| `runner_point.png` | 300 x 460 | Jia's pointing hand, coming up from the bottom edge |
| `usher_open.png` | 300 x 460 | Kei's open hand, coming up from the bottom edge |
| `usher_point.png` | 300 x 460 | Kei's pointing hand, coming up from the bottom edge |
| `tickets_open.png` | 300 x 460 | Hana's open hand, coming up from the bottom edge |
| `tickets_point.png` | 300 x 460 | Hana's pointing hand, coming up from the bottom edge |
| `rival_open.png` | 300 x 460 | The Adequate Dai's open hand, coming up from the bottom edge |
| `rival_point.png` | 300 x 460 | The Adequate Dai's pointing hand, coming up from the bottom edge |
| `critic_open.png` | 300 x 460 | Ito's open hand, coming up from the bottom edge |
| `critic_point.png` | 300 x 460 | Ito's pointing hand, coming up from the bottom edge |
| `lamp_plain.png` | 400 x 820 | the lamp you start with; the light hangs from the top edge, its bulb 108 down |
| `lamp_paper.png` | 400 x 820 | a round paper lantern; the light hangs from the top edge, its bulb 108 down |
| `lamp_disco.png` | 400 x 820 | a mirror ball; the light hangs from the top edge, its bulb 108 down |
| `lamp_forks.png` | 400 x 820 | a chandelier made of forks; the light hangs from the top edge, its bulb 108 down |
| `plant_plain.png` | 320 x 340 | the plant you start with; stands in both front corners of the shop |
| `plant_cactus.png` | 320 x 340 | a cactus in a party hat; stands in both front corners of the shop |
| `plant_monstera.png` | 320 x 340 | a huge leafy plant with holes in its leaves; stands in both front corners of the shop |
| `plant_flamingo.png` | 320 x 340 | plastic flowers and a plastic flamingo; stands in both front corners of the shop |
| `wall_leaves.png` | 2560 x 1440 | wallpaper, green with big leaves: covers the back wall and both side walls, with holes for the door (x 150-334) and the window (x 364-1164) |
| `wall_stripes.png` | 2560 x 1440 | wallpaper, pink and cream stripes, like an ice cream shop: covers the back wall and both side walls, with holes for the door (x 150-334) and the window (x 364-1164) |
| `wall_night.png` | 2560 x 1440 | wallpaper, dark blue with stars and little bowls: covers the back wall and both side walls, with holes for the door (x 150-334) and the window (x 364-1164) |
| `poster_cat.png` | 220 x 320 | a poster of a cat hanging from a branch: HANG IN THERE |
| `poster_lettuce.png` | 220 x 320 | a concert poster for a band called THE ROMAINES |
| `poster_sea.png` | 220 x 320 | a travel poster: a beach with a giant salad bowl for a boat |
| `cat_sit.png` | 328 x 360 | the cat, sitting, looking at you |
| `cat_happy.png` | 328 x 360 | the cat, sitting, eyes shut, being petted (same pose as cat_sit) |
| `cat_walk1.png` | 420 x 280 | the cat walking to the right, step 1 of 2 |
| `cat_walk2.png` | 420 x 280 | the cat walking to the right, step 2 of 2 |
| `cat_curl.png` | 352 x 280 | the cat curled up and asleep, for the trays, seen from above |
| `cat_wake.png` | 352 x 280 | the cat curled up and awake and not sorry (same pose as cat_curl), for the trays, seen from above |
| `heart.png` | 88 x 88 | a small heart, over the cat and between friends |
| `file_icon.png` | 140 x 168 | one of Dev's hidden files: a paper icon with a small pixel face |
| `notdev_happy.png` | 600 x 760 | Not Dev: Dev with eyes too round and a grin too wide, a huge open mouth full of teeth, cut off at the bottom edge |
| `notdev_ok.png` | 600 x 760 | Not Dev: Dev with eyes too round and a grin too wide, grinning, cut off at the bottom edge |
| `notdev_mad.png` | 600 x 760 | Not Dev: Dev with eyes too round and a grin too wide, hurt, cut off at the bottom edge |
| `you_happy.png` | 600 x 760 | You as the assistant: Dev's green sweater, a blank head with a small pixel smile, a name tag, happy, cut off at the bottom edge |
| `you_ok.png` | 600 x 760 | You as the assistant: Dev's green sweater, a blank head with a small pixel smile, a name tag, neutral, cut off at the bottom edge |
| `you_mad.png` | 600 x 760 | You as the assistant: Dev's green sweater, a blank head with a small pixel smile, a name tag, crying, cut off at the bottom edge |
