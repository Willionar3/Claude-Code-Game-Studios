// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is juggling customers and shrinking prep bins fun for 12 days?
// Date: 2026-12-23
// The game's words and content: ingredients, orders, upgrades, MegaLeaf's tricks and the story.
// {P} is the player's name and {S} the shop's.
'use strict';
// price in dollars a portion; day it is learned; kind is what the judge looks for
const ING = {
  lettuce:    { name: 'Lettuce',     day: 1,  price: 1,   kind: 'leaf',   col: 'green' },
  tomato:     { name: 'Tomato',      day: 1,  price: 1,   kind: 'fresh',  col: 'red' },
  cucumber:   { name: 'Cucumber',    day: 1,  price: 1,   kind: 'crunch', col: 'green' },
  crouton:    { name: 'Croutons',    day: 2,  price: 1,   kind: 'crunch', col: 'gold' },
  carrot:     { name: 'Carrot',      day: 3,  price: 1,   kind: 'crunch', col: 'orange' },
  avocado:    { name: 'Avocado',     day: 5,  price: 2.5, kind: 'rich',   col: 'green' },
  feta:       { name: 'Feta',        day: 6,  price: 2,   kind: 'rich',   col: 'white' },
  onion:      { name: 'Red onion',   day: 7,  price: 1,   kind: 'fresh',  col: 'purple' },
  chicken:    { name: 'Chicken',     day: 8,  price: 3,   kind: 'rich',   col: 'gold' },
  kale:       { name: 'Kale',        day: 9,  price: 1.5, kind: 'leaf',   col: 'green' },
  egg:        { name: 'Egg',         day: 10, price: 2,   kind: 'rich',   col: 'white' },
  strawberry: { name: 'Strawberry',  day: 11, price: 2,   kind: 'fresh',  col: 'red' },
  ranch:       { name: 'Ranch',       day: 1, price: 0.5, kind: 'dress',  col: 'white', bottle: true },
  vinaigrette: { name: 'Vinaigrette', day: 4, price: 0.5, kind: 'dress',  col: 'gold',  bottle: true },
};
const TRAYS = Object.keys(ING).filter(k => !ING[k].bottle), BOTTLES = ['ranch', 'vinaigrette'];
const KEYS = { lettuce: 'Digit1', tomato: 'Digit2', cucumber: 'Digit3', crouton: 'Digit4', carrot: 'KeyQ', avocado: 'KeyW', feta: 'KeyE', onion: 'KeyR', chicken: 'KeyA', kale: 'KeyS', egg: 'KeyD', strawberry: 'KeyF', ranch: 'KeyZ', vinaigrette: 'KeyX' }; // laid out as the kitchen's grid is
const LAST_DAY = 12, RETRY_DAY = 8;

// hello before an order, happy, meh, mad
const FOLK = {
  gran:   { hello: ['Hello, dear.', 'Morning, sweetheart.'], happy: ['Oh, lovely!', 'Just like I never made.'], meh: ['Well. It is a salad.'], mad: ['In my day we had standards.'] },
  gym:    { hello: ['BRO.', 'Leaf day, bro.'], happy: ['GAINS!', 'Bowl of champions, bro.'], meh: ['Mid, bro.'], mad: ['This is not on my plan.'] },
  teen:   { hello: ['Hey.', 'So, like,'], happy: ['Okay, that slaps.', 'No notes.'], meh: ["It's fine, I guess."], mad: ['Wow. Okay.'] },
  suit:   { hello: ['I have four minutes.', 'Quickly, please.'], happy: ['Efficient. Good.', "I'll allow it."], meh: ['Per my last order...'], mad: ['I will be writing an email.'] },
  kid:    { hello: ['Hi! Hi! Hi!', 'My mom gave me money.'], happy: ['VEGETABLES!!', 'Best day ever!'], meh: ["I'll trade it at lunch."], mad: ['I am telling everyone.'] },
  beard:  { hello: ['Greetings.', 'I knew this shop before it opened.'], happy: ['Honest food.', 'Small batch. I can tell.'], meh: ['A bit mainstream.'], mad: ['I brewed something better by accident.'] },
  punk:   { hello: ['Oi.', 'Down with lunch. Also,'], happy: ['Anarchy, but tasty.', 'Sick bowl.'], meh: ['Sellout salad.'], mad: ['I respect the chaos. Not the bowl.'] },
  farmer: { hello: ['Howdy.', 'I probably grew this.'], happy: ['Did my crops proud!', 'Now that is a salad.'], meh: ['The cows would eat it.'], mad: ['That lettuce died for this?'] },
  rabbit: { hello: ["Don't ask about the suit.", 'Harold. Birthday parties.'], happy: ['I felt something. Joy, maybe.', 'Worth taking the paws off.'], meh: ['About as good as my day.'], mad: ['Even the rabbit is disappointed.'] },
  influ:  { hello: ['Hi besties!', 'Wait, is this the good light?'], happy: ['Obsessed. Posting it.', 'This bowl has a face card.'], meh: ['I can fix it with a filter.'], mad: ['One star. With a dance.'] },
};

// Riddles. r is the recipe; day is when it can first appear (its newest ingredient, or later).
const RIDDLES = [
  { t: 'Green on green. Nothing red, nothing wet.', r: { lettuce: 1, cucumber: 1 }, day: 1, until: 4 },
  { t: 'A salad with no leaves in it. Everything else you have, though.', r: { tomato: 1, cucumber: 1, ranch: 1 }, day: 1, until: 1 },
  { t: 'What a clown wears on his nose, on a bed of leaves.', r: { tomato: 1, lettuce: 1 }, day: 1, until: 8 },
  { t: 'Mostly water. Two scoops. Pour the white stuff on it.', r: { cucumber: 2, ranch: 1 }, day: 1 },
  { t: 'Just leaves. Twice. I am being punished.', r: { lettuce: 2 }, day: 1, until: 8 },
  { t: 'Toast, but make it healthy. No sauce.', r: { crouton: 1, lettuce: 1 }, day: 2, until: 8 },
  { t: 'Make it loud. Double the stale bread, white sauce so it goes down.', r: { crouton: 2, ranch: 1 }, day: 2 },
  { t: 'I want a sandwich, but someone dropped it: bread, tomato, lettuce, ranch.', r: { crouton: 1, tomato: 1, lettuce: 1, ranch: 1 }, day: 2 },
  { t: "A snowman's nose on a green field.", r: { carrot: 1, lettuce: 1 }, day: 3, until: 8 },
  { t: 'A traffic light. One red, one orange, and lettuce for go.', r: { tomato: 1, carrot: 1, lettuce: 1 }, day: 3 },
  { t: 'Good for the eyes. I need both eyes fixed. Nothing else.', r: { carrot: 2 }, day: 3 },
  { t: 'Lettuce, dressed by two things that never get along.', r: { lettuce: 1, vinaigrette: 1 }, day: 4 },
  { t: 'Crunchy orange coins, toasted cubes, and something sour poured on.', r: { carrot: 1, crouton: 1, vinaigrette: 1 }, day: 4 },
  { t: "The reason I can't afford a house. On toast.", r: { avocado: 1, crouton: 1 }, day: 5 },
  { t: 'Guacamole, before anyone mashed it. The green one and the red one.', r: { avocado: 1, tomato: 1 }, day: 5 },
  { t: 'The fruit with the big stone in it. Two. Hide them under ranch.', r: { avocado: 2, ranch: 1 }, day: 5 },
  { t: 'Take me to Greece: red, cool and crumbly. Dress it in oil.', r: { tomato: 1, cucumber: 1, feta: 1, vinaigrette: 1 }, day: 6 },
  { t: 'Fresh snow on a carrot. No leaves. Winter has no leaves.', r: { feta: 1, carrot: 1 }, day: 6 },
  { t: 'I want to cry in public with an excuse. On lettuce.', r: { onion: 1, lettuce: 1 }, day: 7 },
  { t: 'Make my breath a weapon. Purple, twice. Oil it.', r: { onion: 2, vinaigrette: 1 }, day: 7 },
  { t: 'The one who crossed the road. On lettuce, with crunchy bread.', r: { chicken: 1, lettuce: 1, crouton: 1 }, day: 8 },
  { t: 'Gym day. Just the bird, twice, and the good green fat.', r: { chicken: 2, avocado: 1 }, day: 8 },
  { t: 'The leaf that thinks it is better than the other leaf. Oil and vinegar.', r: { kale: 1, vinaigrette: 1 }, day: 9 },
  { t: 'Both leaves. Let them fight. Ranch is the referee.', r: { kale: 1, lettuce: 1, ranch: 1 }, day: 9 },
  { t: 'Which came first? Put both in and we will find out. On lettuce.', r: { egg: 1, chicken: 1, lettuce: 1 }, day: 10 },
  { t: 'Breakfast. The one with a sun inside, twice, and toast.', r: { egg: 2, crouton: 1 }, day: 10 },
  { t: 'Dessert, but my doctor is watching. Red and sweet, on the curly leaf.', r: { strawberry: 1, kale: 1 }, day: 11 },
  { t: 'Two reds that are both secretly fruit. Snow on top.', r: { strawberry: 1, tomato: 1, feta: 1 }, day: 11 },
];
const STRANGER = {
  4:  { t: 'An orange dawn over a green field. No rain.', r: { carrot: 1, lettuce: 1 }, ok: 'You listened. Hm.', bad: 'No. Look again at the sky.' },
  6:  { t: 'Snow on the red hills. The sea below is oil.', r: { feta: 1, tomato: 1, vinaigrette: 1 }, ok: 'I will remember that snow.', bad: 'That was weather. I asked for a place.' },
  8:  { t: 'The road was crossed. Only lettuce saw it.', r: { chicken: 1, lettuce: 1 }, ok: 'The bird would be proud.', bad: 'The witness was silent, and so am I.' },
  10: { t: 'Two proud leaves. Between them, a small sun in a white sky.', r: { lettuce: 1, kale: 1, egg: 1 }, ok: 'Warm. You are getting warm.', bad: 'The sun did not rise today.' },
  12: { t: 'Make what you would make if no one were watching. At least four different things.', any: 4, r: {}, ok: 'So that is who you are.', bad: 'You were still being watched, I see.' },
};
const JUDGE_LIKES = ['carrot', 'feta', 'chicken', 'egg'];
const COOK_RIDDLES = [
  { t: "A snowman's nose, a fruit shaped like a heart, and snow to lie in.", r: { carrot: 1, strawberry: 1, feta: 1 } },
  { t: 'Which came first? Settle it, on the leaf that thinks it is better.', r: { egg: 1, chicken: 1, kale: 1 } },
  { t: 'Unmashed guacamole, green and red. Something to cry about. Toast.', r: { avocado: 1, tomato: 1, onion: 1, crouton: 1 } },
  { t: 'Every leaf in the house, dressed by two things that never get along.', r: { lettuce: 1, kale: 1, vinaigrette: 1 } },
];

const UPGRADES = [
  { id: 'bins',  art: 'bin',          name: 'Deeper trays',  what: '+2 portions in every tray', cost: [45, 90, 150], gripe: ['Deeper trays. So I chop more. Great. Love that for me.', 'I drew that tray by hand, and you want it bigger.', 'At this point they are bathtubs.'] },
  { id: 'knife', art: 'knife',        name: 'Sharper knife', what: 'One less swipe per item', cost: [60, 130], gripe: ['Sharper? My knife is a rectangle with a gradient.', 'That knife now has more polish than the menu screen.'] },
  { id: 'dev',   art: 'dev_ok',       name: 'Update Dev',    what: 'Dev chops faster', cost: [50, 100, 170], gripe: ['Version 1.1. I feel the same, but guiltier.', 'Version 1.2. You removed my idle animation. That was my lunch.', 'Version 2.0. I can see the frame rate now. It is not good news.'] },
  { id: 'auto',  art: 'board',        name: 'Bigger board',  what: 'Dev adds 3 more portions every refill', cost: [180], gripe: ['A bigger board. For me. To do more work. I am touched, and also tired.'] },
  { id: 'bench', art: 'rabbit_ok',    name: 'Comfy benches', what: 'Customers wait 15% longer', cost: [40, 80, 130], gripe: ['Benches! Nobody will see them. I had no time to draw benches.', 'Imagine the benches are nicer now. I have to.', 'These benches have better back support than my chair.'] },
  { id: 'sign',  art: 'coin',         name: 'Neon sign',     what: 'One more customer a day, bigger tips', cost: [70, 140], gripe: ['More customers. You know I have to animate those, right?', 'The sign now has a glow. The glow cost me a weekend.'] },
  { id: 'menu',  art: 'piece_avocado', name: 'Fancy menu',   what: 'All prices up 12%', cost: [60, 120, 200], gripe: ['We are charging more for the same pixels. Finally, a business model.', 'I put "artisanal" on it. That is the whole update.', 'The menu is leather now. It is a brown texture. Shh.'] },
];

// MegaLeaf's trick for the day: name on the day card, and the way round it
const TRICKS = {
  3:  { id: 'opening',   name: 'Grand opening', tip: 'Everyone is out to look. Expect a real rush at midday.' },
  4:  { id: 'war',       name: 'Price war', tip: 'MegaLeaf sells dollar salads. You can only charge 75%, so live on tips: be quick and exact.' },
  5:  { id: 'mascot',    name: 'Sir Crispin', tip: 'Their crouton is stealing your line. Go to the front and tap him three times.' },
  6:  { id: 'heist',     name: 'The avocado heist', tip: 'They bought every avocado in town. When someone orders avocado, use CUCUMBER instead.' },
  7:  { id: 'reviews',   name: 'Fake reviews', tip: 'Everyone is watching you today. Good and bad bowls both count double for the street.' },
  8:  { id: 'jingle',    name: 'The jingle', tip: 'Their speakers drown out your customers. Read each order before the notes cover it.' },
  9:  { id: 'poach',     name: 'Dev quit', tip: 'MegaLeaf hired Dev. The trays start full, but nobody refills them, and there is no peeking.' },
  10: { id: 'inspector', name: 'Surprise inspection', tip: 'An inspector will join the line. Serve a perfect bowl or pay a $30 fine.' },
  11: { id: 'coupons',   name: 'Coupon flood', tip: 'They mailed out coupons with YOUR address on them. Nearly everyone comes at once.' },
  12: { id: 'all',       name: 'Everything at once', tip: 'The price war, the jingle and Sir Crispin. All of it. Hold the line.' },
};

// The story, shown each morning. [who, mood, words]; ['new', ingredient, words] shows an ingredient.
const STORY = {
  1: { bg: 'bg_shop', lines: [
    ['dev', 'happy', "{P}! You made it. Welcome to {S}. I'm Dev. I chop things, and I also made this game."],
    ['dev', 'mad', "Please ignore how I look right now. We spent the art budget on the lettuce."],
    ['dev', 'ok', 'There was going to be a tutorial, but it got cut, so you get me, talking.'],
    ['dev', 'happy', 'The trays are already full. I did that before you came in.'],
    ['new', 'lettuce', 'I refill the trays all day, too. If one runs out and you cannot wait, tap it and swipe down through the food, on the dotted lines.'],
  ] },
  2: { bg: 'bg_shop', lines: [
    ['dev', 'happy', 'Day two! Statistically, most players quit before this. I am so proud of us.'],
    ['gran', 'ok', 'Have you seen that building across the street, dear? They painted over the windows. Nobody paints over windows for a good reason.'],
    ['dev', 'ok', 'Huh. I did not put that building there.'],
    ['new', 'crouton', 'New today: croutons. It is old bread with confidence.'],
  ] },
  3: { bg: 'bg_street', lines: [
    ['blaine', 'happy', 'Knock knock! Blaine, Regional Vice President of Leaves at MegaLeaf. Love the wood. Very "before".'],
    ['blaine', 'happy', 'We have 4,000 locations and one salad. We are going to be such good neighbors. For about two weeks.'],
    ['dev', 'mad', 'Did they just foreshadow at us? In MY game?'],
    ['crispin', 'happy', 'HEAR YE! Free samples! Mostly dressing!'],
    ['new', 'carrot', 'New today: carrots. We answer 4,000 locations with a root vegetable.'],
  ] },
  4: { bg: 'bg_shop', lines: [
    ['dev', 'ok', 'They are selling salads for a dollar. The BOWL costs more than a dollar. I looked it up, and then I got sad.'],
    ['blaine', 'happy', 'Oh, we lose money on every one! We just have more of it to lose. Toodles!'],
    ['dev', 'ok', 'Also, someone in a trench coat has been standing outside since six. They are not in my character list.'],
    ['new', 'vinaigrette', 'New today: vinaigrette. Oil and vinegar. They hate each other, and it works.'],
  ] },
  5: { bg: 'bg_shop', lines: [
    ['crispin', 'happy', "FAIR CUSTOMERS! Why stand in THIS line, when thou couldst stand in OURS?"],
    ['dev', 'mad', 'Is that a crouton in armor? They have a mascot budget? We do not have a CHAIR budget.'],
    ['gym', 'happy', 'Bro. That crouton is shredded.'],
    ['new', 'avocado', 'New today: avocado. Ripe for eleven minutes. Plan accordingly.'],
  ] },
  6: { bg: 'bg_shop', lines: [
    ['dev', 'mad', 'The avocados are gone. Not ours. ALL of them. MegaLeaf bought every avocado in town overnight.'],
    ['blaine', 'happy', 'We do not even use avocado! We just like having them. We have a room.'],
    ['dev', 'happy', 'New plan: when anyone orders avocado, give them cucumber. It is green. Nobody reads the patch notes.'],
    ['new', 'feta', 'New today: feta. It is a cheese that already gave up, which saves time.'],
  ] },
  7: { bg: 'bg_shop', lines: [
    ['influ', 'mad', 'Um, bestie? You have 900 new one-star reviews, and they all say "I, a human, disliked the bowl."'],
    ['dev', 'mad', 'One of them reviewed ME. "Assistant feels unfinished." I AM unfinished! That is personal!'],
    ['farmer', 'ok', 'Whole street is going to be watching you today. So give them something to watch.'],
    ['new', 'onion', 'New today: red onion. If anyone asks, that is why I am crying.'],
  ] },
  8: { bg: 'bg_street', lines: [
    ['narr', '', '"Mega, mega, MegaLeaf! It is legally a leaf!" The speakers face your shop. There are eleven of them.'],
    ['dev', 'ok', 'We have one song. I wrote it on a toy piano. They have a CHOIR.'],
    ['teen', 'ok', 'I have noise cancelling headphones and I can still hear it. I hear it when I sleep.'],
    ['new', 'chicken', 'New today: chicken. Our first ingredient that had opinions.'],
  ] },
  9: { bg: 'bg_shop', lines: [
    ['narr', '', 'A sticky note is on the cutting board. "Went to MegaLeaf. They have a budget. And chairs. Sorry. Dev."'],
    ['narr', '', 'The note goes on: "I filled the trays before you came in. After that, you are on your own."'],
    ['blaine', 'happy', 'Your little assistant signed this morning. We gave Dev a lanyard. You should have seen that face.'],
    ['kid', 'mad', 'You have to do ALL the chopping? By yourself? That is so unfair. Can I have a salad?'],
    ['new', 'kale', 'The note goes on: "New today: kale. Massage it. I am serious. Look it up."'],
  ] },
  10: { bg: 'bg_shop', lines: [
    ['dev', 'ok', 'So. I am back. Their code was one function, eleven thousand lines long. It was called "salad2_final_REAL".'],
    ['blaine', 'happy', '{P}! Let us be adults. We buy {S}, you get a lanyard, and this all becomes a parking lot. Fifty thousand dollars.'],
    ['choice', '', 'Sell {S} to MegaLeaf?', ['No.', 'Yes?'], ['dev', 'mad', 'Nice try. I never wrote that ending. There is no parking lot in the files. We are saying no.']],
    ['blaine', 'mad', 'Cute. By the way, somebody phoned in a health inspection. Wonder who!'],
    ['new', 'egg', 'New today: eggs. Boiled, so they are already over it.'],
  ] },
  11: { bg: 'bg_shop', lines: [
    ['suit', 'ok', 'I received 40 coupons this morning. "One free bowl." The address on them is yours.'],
    ['dev', 'mad', 'They mailed them to the whole city. I have not even drawn the whole city.'],
    ['rabbit', 'ok', 'There is a line around the block. I had to wear the suit to get through. People respect the suit.'],
    ['new', 'strawberry', 'New today: strawberries, in a salad. Trust me. I have seen the design document. I wrote it. It is one page.'],
  ] },
  12: { bg: 'bg_street', lines: [
    ['blaine', 'mad', 'Four thousand locations, and THIS street will not budge? Fine. Speakers up. Prices down. Release the crouton.'],
    ['crispin', 'ok', 'My lord, I am tired, and I think I am going stale.'],
    ['dev', 'ok', 'Last normal day, {P}. If tomorrow goes badly, I want you to know I backed up the save file. Emotionally.'],
    ['gran', 'happy', 'We are all coming, dear. The whole street. I brought my own fork.'],
  ] },
  13: { bg: 'bg_arena', lines: [
    ['blaine', 'mad', 'Enough! A cook-off. Here, today, in front of everyone. The loser leaves the street.'],
    ['dev', 'happy', 'A boss fight! I always wanted to add a boss fight. I had no idea how!'],
    ['stranger', 'ok', 'Every contest needs a judge who cannot be bought. I will judge.'],
    ['blaine', 'happy', 'And who are you supposed to be?'],
    ['stranger', 'ok', 'Hungry.'],
    ['dev', 'ok', 'Three rounds. Speed first: one minute, as many right bowls as you can. Trays are full. Go, go, go!'],
  ] },
  round2: { bg: 'bg_arena', lines: [
    ['crispin', 'happy', 'Our BowlBot fills a bowl every seven seconds! Sometimes with salad!'],
    ['stranger', 'ok', 'Speed is only hurry. Round two. Four riddles. Answer me in bowls.'],
    ['dev', 'mad', 'They took my console. You get ONE peek, {P}. Make it count.'],
  ] },
  round3: { bg: 'bg_arena', lines: [
    ['stranger', 'ok', 'The last round has no order. Make me a bowl that is yours, with a name.'],
    ['blaine', 'happy', 'Easy. We made ours in a lab. It is called Bowl.'],
    ['dev', 'ok', 'Take your time, there is no clock. A good one has a leaf, a crunch, something rich and one dressing. And you served this judge four bowls. Remember what was in them?'],
  ] },
  win: { bg: 'bg_arena', lines: [
    ['stranger', 'happy', 'I have eaten in every city that has a spoon. This street has a bowl in it that I will think about for years.'],
    ['blaine', 'mad', 'This is not over! I have to go and fill in a form about it!'],
    ['crispin', 'happy', 'I quit! Dost thou have any openings? I come with my own lunch!'],
    ['stranger', 'ok', 'Everyone else, look away. {P}, look here.'],
  ] },
  scout: { bg: 'bg_legion', lines: [
    ['cobb', 'happy', 'The name is Cobb. I hold the Western seat of a table that does not exist.'],
    ['narr', '', 'The street is gone. There are five hooded figures, six bowls, and one empty chair. It has a C on it.'],
    ['legion', '', 'WE ARE THE LEGION OF BOWLS.'],
    ['cobb', 'ok', 'One seat for salads. The others keep the burrito bowl, the soup, the mezze bowl, the rice bowl and the ramen. Each one has a kitchen, and each one will want to see you sweat.'],
    ['legion', '', 'THE SALAD MAKER WILL WORK IN ALL OF OUR KITCHENS. OR IN NONE.'],
    ['dev', 'mad', 'Six KITCHENS? {P}, I have drawn ONE kitchen. I need to lie down.'],
    ['cobb', 'happy', 'Pack a knife. We leave at dawn.'],
  ] },
  lose: { bg: 'bg_arena', lines: [
    ['blaine', 'happy', 'And THAT is why we have four thousand locations!'],
    ['dev', 'ok', 'Okay. Good news: I backed up the save. We go back to day 8, and you keep every upgrade you bought.'],
    ['dev', 'happy', 'Blaine will not remember a thing. Blaine is barely coded.'],
  ] },
};

const DEV = {
  perfect: ['Exact. I checked it against the source.', 'That bowl passed all my tests. I have two tests.', 'Perfect! I should add an achievement. I will not, but I should.', 'Clean. Ship it.', 'Look at you, reading.'],
  ok: ['Close enough for early access.', 'Slightly wrong. We call that "a feature".', 'They will not notice. They noticed.'],
  bad: ['That was a bug. In you.', 'I am logging that one as "player error".', 'Bold. Wrong, but bold.'],
  walk: ['They left. I never even got to animate them eating.', 'Another customer returned to the void.', 'They rage quit. In REAL life.'],
  low: ['We are low on {i}. Tap its name and I will do it next.', '{i} is nearly out. I see it. I see everything. I am the developer.', 'Running out of {i}. This is called tension. I designed it.'],
  out: ['Out of {i}! Tap the empty tray and I will drop everything!', 'No more {i}! This was in the design document!'],
  sent: ['Dropping everything for {i}.', 'Chopping {i}. Do not rush me, I am one frame at a time.', 'Fine. {i}. I have a degree, you know.', 'On it. If I lose a finger, reload the page.', '{i}, coming up. Eventually.'],
  done: ['{i} is done. Hold your applause. No, really, do it now.', 'Fresh {i}. Compiled with no errors.', 'There. {i}. My wrist has clipped through the board.'],
  peek: ['You did not see this.', 'Opening the console. Act natural.', 'This is technically cheating. I allow it, I made the rules.'],
  idle: ['Chop, refill, chop, refill. I am a while loop with a knife.', 'Do not mind me. I am loading.', 'If you see a seam in the wallpaper, no you do not.', 'I should have made a puzzle game.', 'That lamp took me nine hours.', 'Someone online said salads are not gameplay. I think about it daily.', 'There is no sky up there, by the way. I just never drew the ceiling.', 'The customers only have one shirt each. Be kind.', 'I gave everyone eyebrows. You are welcome.'],
  clean: ['Clean cuts! Bonus portion!', 'On the line. Show-off.'],
  shoo: ['Yes! Back in the toaster!', 'Be gone, bread!'],
  stolen: ['The crouton took one! Go out front and tap him next time!'],
  heist: ['No avocado! Use cucumber! Be cool about it!'],
  back: ["I'm back. Do not say anything. Their chairs were TOO good."],
  open: ['The trays are full. I did that before you came in.', 'Everything is prepped. I did it before you came in. You are welcome.', 'I filled every tray before you came in. I also practised looking casual about it.', 'Doors open, trays full. I did that before you came in. Everyone act three-dimensional.', 'All prepped before you came in. I hope I saved.'],
  spoiled: ['{n} portions went to the compost. The compost is a trash can I tinted green.', 'We threw out {n} portions. Fresh start tomorrow. That is a mechanic AND a life lesson.'],
  spotless: ['Nothing left over. I am not crying, that is a particle effect.'],
};
const BOWL_NAMES = ['The Final Build', 'Leaf Me Alone', 'Version One', 'The Whole Street', 'Bowl of Destiny', 'Hail Caesar-ish'];
