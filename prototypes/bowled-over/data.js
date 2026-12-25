// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is juggling customers and shrinking prep bins fun for 24 days?
// Date: 2026-12-23
// The game's words and content: ingredients, orders, upgrades, MegaLeaf's tricks and the story.
// {P} is the player's name and {S} the shop's.
'use strict';
// price in dollars a portion; day it is learned; kind is what the judge looks for; meat is cooked on the grill, by you
const ING = {
  lettuce:    { name: 'Lettuce',     day: 1,  price: 1,   kind: 'leaf',   col: 'green' },
  tomato:     { name: 'Tomato',      day: 1,  price: 1,   kind: 'fresh',  col: 'red' },
  cucumber:   { name: 'Cucumber',    day: 1,  price: 1,   kind: 'crunch', col: 'green' },
  crouton:    { name: 'Croutons',    day: 3,  price: 1,   kind: 'crunch', col: 'gold' },
  carrot:     { name: 'Carrot',      day: 7,  price: 1,   kind: 'crunch', col: 'orange' },
  avocado:    { name: 'Avocado',     day: 11, price: 2.5, kind: 'rich',   col: 'green' },
  feta:       { name: 'Feta',        day: 15, price: 2,   kind: 'rich',   col: 'white' },
  onion:      { name: 'Red onion',   day: 17, price: 1,   kind: 'fresh',  col: 'purple' },
  kale:       { name: 'Kale',        day: 19, price: 1.5, kind: 'leaf',   col: 'green' },
  egg:        { name: 'Egg',         day: 21, price: 2,   kind: 'rich',   col: 'white' },
  strawberry: { name: 'Strawberry',  day: 23, price: 2,   kind: 'fresh',  col: 'red' },
  chicken:    { name: 'Chicken',     day: 5,  price: 3.5, kind: 'rich',   col: 'gold',  meat: true },
  steak:      { name: 'Steak',       day: 13, price: 4.5, kind: 'rich',   col: 'brown', meat: true },
  ranch:       { name: 'Ranch',       day: 1, price: 0.5, kind: 'dress',  col: 'white', bottle: true },
  vinaigrette: { name: 'Vinaigrette', day: 9, price: 0.5, kind: 'dress',  col: 'gold',  bottle: true },
};
const TRAYS = Object.keys(ING).filter(k => !ING[k].bottle), BOTTLES = ['ranch', 'vinaigrette'], MEATS = TRAYS.filter(k => ING[k].meat);
const GRID = [...TRAYS.filter(k => !ING[k].meat), ...BOTTLES, ...MEATS]; // the steel frame, five a row
// Odd days teach an ingredient, even days from 6 carry a MegaLeaf trick, and the cook-off comes after day 24
const LAST_DAY = 24, RETRY_DAY = 16, OPEN_DAY = 6, HEIST_DAY = 12;

// hello before an order, happy, meh, mad
const FOLK = {
  gran:   { hello: ['Hello, dear.', 'Morning, sweetheart.'], happy: ['Oh, lovely!', 'Just like I never made.'], meh: ['Well. It is a salad.'], mad: ['In my day we had standards.'] },
  gym:    { hello: ['What up dude.', 'Apparently plant based protein is a new thing.'], happy: ['Dude, this is great!', 'Bowl of champions, bro.'], meh: ['Mid, bro.'], mad: ['This is not on my plan.'] },
  teen:   { hello: ['Hey.', 'So, like,'], happy: ['Ya, this slaps.', 'No notes.'], meh: ["It's fine, I guess."], mad: ['Wow. Okay.'] },
  suit:   { hello: ['I have four minutes.', 'Quickly, please.'], happy: ['Efficient. Good.', "I'll allow it."], meh: ['Per my last order...'], mad: ['I will be writing an email.'] },
  kid:    { hello: ['Hi! Hi! Hi!', 'My mom gave me money.'], happy: ['YES!!', 'Best day ever!'], meh: ["I'll trade it at lunch."], mad: ['I am telling everyone.'] },
  beard:  { hello: ['Greetings.', 'I heard this place is organic.'], happy: ['Honest food.', 'Woah, is this artisanal?'], meh: ['A bit mainstream.'], mad: ['I brewed something better by accident.'] },
  punk:   { hello: ['Oi.', 'Down with the capitalist construct of lunch. However,'], happy: ['Love it, luv.', 'Sick bowl.'], meh: ['Sellout salad.'], mad: ['I respect the chaos. Not the bowl.'] },
  farmer: { hello: ['Howdy.', 'I probably grew this.'], happy: ['Did my crops proud!', 'Now that is a salad.'], meh: ['The cows would eat it.'], mad: ['That lettuce died for this?'] },
  rabbit: { hello: ["Don't ask about the suit."], happy: ['I felt something. Joy, maybe.', 'Worth taking the paws off.'], meh: ['About as good as my day.'], mad: ['Embarrassing bowl, and I wear this all day.'] },
  influ:  { hello: ['Hey girl!', 'Wait, this can be a post.'], happy: ['Obsessed. Posting it.', 'I can do promo! Paid, of course.'], meh: ['I can fix it with a filter.'], mad: ['One star. Me and my 3,000 followers won\'t be back.'] },
};

// Riddles. r is the recipe. A riddle can appear once all its ingredients are known, until its last day.
const RIDDLES = [
  { t: 'Green on green. Nothing red, nothing wet.', r: { lettuce: 1, cucumber: 1 }, until: 6 },
  { t: 'A salad with no leaves in it. Everything else you have, though.', r: { tomato: 1, cucumber: 1, ranch: 1 }, until: 1 },
  { t: 'What a clown wears on his nose, on a bed of leaves.', r: { tomato: 1, lettuce: 1 }, until: 14 },
  { t: 'Mostly water. Two scoops. Pour the white stuff on it.', r: { cucumber: 2, ranch: 1 } },
  { t: 'Just leaves, twice. Consider it a punishment.', r: { lettuce: 2 }, until: 14 },
  { t: 'Toast, but make it healthy. No sauce.', r: { crouton: 1, lettuce: 1 }, until: 14 },
  { t: 'Double up on the stale bread. White sauce to spice it up. I\'ll pass on the vegetables.', r: { crouton: 2, ranch: 1 } },
  { t: 'I want a sandwich, but someone dropped it: bread, tomato, lettuce, ranch.', r: { crouton: 1, tomato: 1, lettuce: 1, ranch: 1 } },
  { t: "A snowman's nose on a green field.", r: { carrot: 1, lettuce: 1 }, until: 14 },
  { t: 'A traffic light. One red, one orange, and lettuce for go.', r: { tomato: 1, carrot: 1, lettuce: 1 } },
  { t: 'Good for the eyes. I need both eyes fixed. Nothing else.', r: { carrot: 2 } },
  { t: 'Lettuce, dressed by two things that never get along.', r: { lettuce: 1, vinaigrette: 1 } },
  { t: 'Crunchy orange coins, toasted cubes, and something sour poured on.', r: { carrot: 1, crouton: 1, vinaigrette: 1 } },
  { t: "The reason I can't afford a house. On toast.", r: { avocado: 1, crouton: 1 } },
  { t: 'Guacamole, before anyone mashed it. The green one and the red one.', r: { avocado: 1, tomato: 1 } },
  { t: 'The fruit with the big stone in it. Two. Hide them under ranch.', r: { avocado: 2, ranch: 1 } },
  { t: 'Take me to Greece: red, cool and crumbly. Dress it in oil.', r: { tomato: 1, cucumber: 1, feta: 1, vinaigrette: 1 } },
  { t: 'Fresh snow on a carrot. No leaves, it\'s winter after all.', r: { feta: 1, carrot: 1 } },
  { t: 'I want to cry in public with an excuse. On lettuce.', r: { onion: 1, lettuce: 1 } },
  { t: 'Make my breath a weapon. Purple, twice. Oil it.', r: { onion: 2, vinaigrette: 1 } },
  { t: 'The one who crossed the road. On lettuce, with crunchy bread.', r: { chicken: 1, lettuce: 1, crouton: 1 } },
  { t: 'Gym day. Just the bird, twice, and the good green fat.', r: { chicken: 2, avocado: 1 } },
  { t: 'The leaf that thinks it is better than the other leaf. Oil and vinegar.', r: { kale: 1, vinaigrette: 1 } },
  { t: 'Both leaves. Let them fight. Ranch is the referee.', r: { kale: 1, lettuce: 1, ranch: 1 } },
  { t: 'Which came first? Put both in and we will find out. On lettuce.', r: { egg: 1, chicken: 1, lettuce: 1 } },
  { t: 'Breakfast. The one with a sun inside, twice, and toast.', r: { egg: 2, crouton: 1 } },
  { t: 'Dessert, but my doctor is watching. Red and sweet, on the curly leaf.', r: { strawberry: 1, kale: 1 } },
  { t: 'Two reds that are both secretly fruit. Snow on top.', r: { strawberry: 1, tomato: 1, feta: 1 } },
  { t: 'It clucked. Now it lies on cold green coins.', r: { chicken: 1, cucumber: 1 } },
  { t: 'The bird, under the white sauce. No leaves. The bird had enough of leaves.', r: { chicken: 1, ranch: 1 } },
  { t: 'Moo, but quietly. On lettuce.', r: { steak: 1, lettuce: 1 } },
  { t: 'A steakhouse after the budget meeting. Beef, and the free bread.', r: { steak: 1, crouton: 1 } },
  { t: 'Surf and turf. Skip the surf. Two turfs.', r: { steak: 2 } },
  { t: 'A farmyard truce, on a green field: the one that moos, and the one that clucks.', r: { steak: 1, chicken: 1, lettuce: 1 } },
  { t: 'A cow walks into Greece. White and crumbly, oil on top.', r: { steak: 1, feta: 1, vinaigrette: 1 } },
];
for (const q of RIDDLES) q.day = Math.max(...Object.keys(q.r).map(k => ING[k].day));
const STRANGER = {
  8:  { t: 'An orange dawn over a green field. No rain.', r: { carrot: 1, lettuce: 1 }, ok: 'You listened. Hm.', bad: 'No. Look again at the sky.' },
  12: { t: 'The road was crossed. Only lettuce saw it.', r: { chicken: 1, lettuce: 1 }, ok: 'The bird would be proud.', bad: 'The witness was silent, and so am I.' },
  16: { t: 'Snow on the red hills. The sea below is oil.', r: { feta: 1, tomato: 1, vinaigrette: 1 }, ok: 'I will remember that snow.', bad: 'That was weather. I asked for a place.' },
  22: { t: 'Two proud leaves. Between them, a small sun in a white sky.', r: { lettuce: 1, kale: 1, egg: 1 }, ok: 'Warm. You are getting warm.', bad: 'The sun did not rise today.' },
  24: { t: 'Make what you would make if no one were watching. At least four different things.', any: 4, r: {}, ok: 'So that is who you are.', bad: 'You were still being watched, I see.' },
};

// The small stories. A visit is a customer who comes on that day, part way through (at, 0 to 1).
// say replaces their hello; r is their order (none: a clear one of the day); ok and bad are what they say on leaving.
const VISITS = {
  3:  [{ who: 'rabbit', at: 0.75 }],
  4:  [{ who: 'suit', at: 0.2, say: 'I have four minutes. Three and a half now.', ok: 'Efficient. I have ninety seconds left. What do people DO with those?' }],
  5:  [{ who: 'gran', at: 0.75, say: 'You turn the bird once, dear. Only once.', r: { chicken: 1, lettuce: 1 }, ok: 'My old colleagues would have wept. I mean my book club.', bad: 'Hm. I have sent people home for less.' }],
  7:  [{ who: 'rabbit', at: 0.2 }],
  8:  [{ who: 'suit', at: 0.2, say: 'I have six minutes. A meeting died.', ok: 'I tasted that one. All the way through.' }],
  9:  [{ who: 'gran', at: 0.75, say: 'Oil first, then vinegar. It was settled by a vote, in 1974.', r: { lettuce: 1, tomato: 1, vinaigrette: 1 }, ok: 'Four seats to two. I mean, so I heard.', bad: 'We had a word for that bowl. The minutes are sealed.' }],
  11: [{ who: 'rabbit', at: 0.2 }],
  13: [{ who: 'suit', at: 0.2, say: 'I have eleven minutes, and I am going to use ALL of them.', ok: 'There is a window here. Has it always had a window?' }, { who: 'crispin', at: 0.75, say: 'Psst. I was never here. No croutons. That would be a family matter.', r: { lettuce: 1, tomato: 1, ranch: 1 }, ok: 'By my crust. It is WET. In a good way.', bad: 'Alas. It tasteth like home.' }],
  14: [{ who: 'gran', at: 0.2, say: 'Somebody should write to them about you, dear.', ok: '"Them"? Did I say "them"? I am very old.', bad: 'Perhaps next month.' }],
  15: [{ who: 'rabbit', at: 0.2 }, { who: 'punk', at: 0.75, flip: true, say: 'Everything looks fine from here.', r: { lettuce: 1, cucumber: 1, ranch: 1 }, ok: 'Good bowl. It fell up.', bad: 'Even upside down, that is the wrong way round.' }],
  17: [{ who: 'crispin', at: 0.2, say: 'They feed us lab leaf. I have become... softer.', r: { lettuce: 1, cucumber: 1, vinaigrette: 1 }, ok: 'I shall not forget this, salad friend.', bad: 'I have eaten worse. I work for worse.' }],
  18: [{ who: 'suit', at: 0.2, say: 'I have an hour. They think I am at the dentist.', ok: 'I looked out of a window today. For no reason.' }],
  19: [{ who: 'rabbit', at: 0.2 }],
  21: [{ who: 'crispin', at: 0.2, say: 'My armor is bread, and I am going stale. One more, for courage.', r: { lettuce: 1, egg: 1, ranch: 1 }, ok: 'If we meet in battle, I shall steal SLOWLY.', bad: 'Then we meet as enemies. Soggy ones.' }, { who: 'gran', at: 0.75, say: 'I gave up my seat for my knees, dear. Not for want of salad.', r: { kale: 1, tomato: 1, vinaigrette: 1 }, ok: 'They will like you. Forget I said "they".', bad: 'One more try tomorrow. I already posted the letter.' }],
  22: [{ who: 'suit', at: 0.75, say: 'I quit this morning. I have all the minutes.', ok: 'So THAT is what lettuce tastes like. I have been ordering it for years.', bad: 'It is wrong, and I have time to feel that.' }],
  23: [{ who: 'rabbit', at: 0.2, say: 'All right, you earned it. The real reason I wear the suit is... oh, is that feta?', r: { lettuce: 1, feta: 1, strawberry: 1 }, ok: 'Sorry, what were we talking about?', bad: 'I will take that story to my grave.' }],
};
// Harold gives the next one of these each time he comes in
const EXCUSES = ["Don't ask about the suit.", 'The suit? It is laundry day.', 'I lost a bet.', 'I won a bet.', 'The zipper has been stuck since spring.', 'It is for tax reasons.', 'I am undercover. As what? Exactly.', 'A witch. A small one.', 'It has very good pockets.', 'My dentist recommended it.', 'It is not a suit. It is a commitment.', 'There is a party. There is always a party.', 'I am hiding from a taller rabbit.', 'You should see the other rabbit.'];
// Ms. Park, from the day given: her hellos, and how much longer she waits
const SUIT = [[1, ['I have four minutes.', 'Quickly, please.'], 1], [8, ['I have six minutes.', 'I walked here. It took longer. I allowed it.'], 1.15], [13, ['I have eleven minutes.', 'Take your time. A little of it.'], 1.35], [18, ['I have an hour.', 'My phone is off. It is fine. I am fine.'], 1.6], [22, ['No rush.', 'I have all day. It is wonderful, and a bit loud.'], 2]];

// Stolen avocados, one a day after the heist until all are found: x, y, turn, and what Dev says
const AVOS = [
  [872, 578, 0.2, 'An avocado! With a MegaLeaf sticker! One of the stolen ones! There must be more of them in here.'], [1252, 236, 0, 'Another one! On my shelf! I DREW that shelf!'],
  [762, 440, -0.2, 'They are hiding them in plain sight. Diabolical. And ripe.'], [36, 446, 0.5, 'In the PLANT? Somebody watered that.'],
  [604, 366, 0, 'On the window ledge. It was sunbathing.'], [1168, 101, 1.57, 'That was in my LAMP. That lamp took me nine hours.'],
  [300, 662, -0.3, 'It was in the tip area. Did an avocado TIP us?'], [1012, 104, 0.1, 'That is all eight! There is an address on the last sticker. We are going there. Tonight.'],
];
// Tap the lamp five times
const LAMP = ['Okay. You found the lamp. Sit down. That lamp took me nine hours.', 'Hours one to three: the wrong yellow. Hours four to eight: a different wrong yellow.', 'Hour nine, it was the first yellow again. I cried, and then I drew the shadow.', 'Nobody has ever tapped it five times. Thank you. Please go and sell a salad.'];
const FLIPPED = ['Do NOT look at that one. Please. Serve them, and do not make eye contact.', 'We never speak of this. It was one minus sign. ONE.'];

const JUDGE_LIKES = ['carrot', 'feta', 'chicken', 'egg'];
const COOK_RIDDLES = [
  { t: "A snowman's nose, a fruit shaped like a heart, and snow to lie in.", r: { carrot: 1, strawberry: 1, feta: 1 } },
  { t: 'Which came first? Settle it, on the leaf that thinks it is better.', r: { egg: 1, chicken: 1, kale: 1 } },
  { t: 'Unmashed guacamole, green and red. Something to cry about. Toast.', r: { avocado: 1, tomato: 1, onion: 1, crouton: 1 } },
  { t: 'Every leaf in the house, dressed by two things that never get along.', r: { lettuce: 1, kale: 1, vinaigrette: 1 } },
];

const UPGRADES = [
  { id: 'bins',  art: 'bin',          name: 'Deeper trays',  what: '+2 in every tray, +1 for meat', cost: [45, 120, 240], gripe: ['Deeper trays. So I chop more. Great. Love that for me.', 'I drew that tray by hand, and you want it bigger.', 'At this point they are bathtubs.'] },
  { id: 'knife', art: 'knife',        name: 'Sharper knife', what: 'One less swipe per item', cost: [60, 200], gripe: ['Sharper? My knife is a rectangle with a gradient.', 'That knife now has more polish than the menu screen.'] },
  { id: 'dev',   art: 'dev_ok',       name: 'Update Dev',    what: 'Dev chops faster', cost: [50, 150, 290], gripe: ['Version 1.1. I feel the same, but guiltier.', 'Version 1.2. You removed my idle animation. That was my lunch.', 'Version 2.0. I can see the frame rate now. It is not good news.'] },
  { id: 'auto',  art: 'board',        name: 'Bigger board',  what: 'Dev adds 3 more portions every refill', cost: [280], gripe: ['A bigger board. For me. To do more work. I am touched, and also tired.'] },
  { id: 'bench', art: 'rabbit_ok',    name: 'Comfy benches', what: 'Customers wait 15% longer', cost: [40, 120, 220], gripe: ['Benches! Nobody will see them. I had no time to draw benches.', 'Imagine the benches are nicer now. I have to.', 'These benches have better back support than my chair.'] },
  { id: 'sign',  art: 'coin',         name: 'Neon sign',     what: 'One more customer a day, bigger tips', cost: [70, 220], gripe: ['More customers. You know I have to animate those, right?', 'The sign now has a glow. The glow cost me a weekend.'] },
  { id: 'menu',  art: 'piece_avocado', name: 'Fancy menu',   what: 'All prices up 12%', cost: [60, 180, 340], gripe: ['We are charging more for the same pixels. Finally, a business model.', 'I put "artisanal" on it. That is the whole update.', 'The menu is leather now. It is a brown texture. Shh.'] },
];

// MegaLeaf's trick for the day: name on the day card, and the way round it
const TRICKS = {
  6:  { id: 'opening',   name: 'Grand opening', tip: 'Everyone is out to look. Expect a real rush at midday.' },
  8:  { id: 'war',       name: 'Price war', tip: 'MegaLeaf sells dollar salads. You can only charge 75%, so live on tips: be quick and exact.' },
  10: { id: 'mascot',    name: 'Sir Crispin', tip: 'Their crouton is stealing your line. Go to the front and tap him three times.' },
  12: { id: 'heist',     name: 'The avocado heist', tip: 'They bought every avocado in town. When someone orders avocado, use CUCUMBER instead.' },
  14: { id: 'reviews',   name: 'Fake reviews', tip: 'Everyone is watching you today. Good and bad bowls both count double for the street.' },
  16: { id: 'jingle',    name: 'The jingle', tip: 'Their speakers drown out your customers. Read each order before the notes cover it.' },
  18: { id: 'poach',     name: 'Dev quit', tip: 'MegaLeaf hired Dev. The trays start full, but nobody refills them, and there is no peeking.' },
  20: { id: 'inspector', name: 'Surprise inspection', tip: 'An inspector will join the line. Serve a perfect bowl or pay a $30 fine.' },
  22: { id: 'coupons',   name: 'Coupon flood', tip: 'They mailed out coupons with YOUR address on them. Nearly everyone comes at once.' },
  24: { id: 'all',       name: 'Everything at once', tip: 'The price war, the jingle and Sir Crispin. All of it. Hold the line.' },
};

// The story, shown each morning. [who, mood, words, another background]; ['new', ingredient, words] shows
// an ingredient. 'bot' is BowlBot, typing into Dev's console. lines can be a function of the save.
const STORY = {
  1: { bg: 'bg_shop', lines: [
    ["dev", "happy", "{P}! You made it. Welcome to {S}. My name is Dev. I'll help around the kitchen, and I also created this game."],
    ["dev", "mad", "Please don't judge the art, I spent all the budget on ingredients. You have no idea how expensive virtual avocado is."],
    ["dev", "ok", "There was going to be an awesome tutorial, but well, budget..."],
    ["dev", "happy", "The trays are already full. I did that before you came in."],
    ["new", "lettuce", "I refill the trays all day, too. If one runs out and you cannot wait, tap it and swipe down through the food, on the dotted lines."],
  ] },
  2: { bg: 'bg_shop', lines: [
    ["dev", "happy", "Day two! Statistically, most players quit before this. I am so proud of us."],
    ["gran", "ok", "Have you seen that building across the street, dear? They painted over the windows. Nobody paints over windows for a good reason."],
    ["dev", "ok", "Huh. I did not put that building there."],
    ["dev", "happy", "Anyway! From tomorrow, we get something new to chop every other day. I paced it myself. You are welcome."],
  ] },
  3: { bg: 'bg_shop', lines: [
    ["teen", "ok", "That place over there has a sign up now. It says \"leaves\". That is the whole sign."],
    ["dev", "ok", "That is not ominous at all."],
    ["new", "crouton", "New today: croutons. It is old bread with confidence."],
  ] },
  4: { bg: 'bg_shop', lines: [
    ["dev", "ok", "I looked up that building in my own files. The folder is called \"good_neighbor\". I never made a folder called that."],
    ["gran", "ok", "Keep your knife sharp, dear. I have seen shops like that come and go. Mostly come."],
    ["dev", "happy", "If anyone starts tapping their foot today, hurry. I had a patience meter, but it was a carrot, and people stared at it."],
  ] },
  5: { bg: 'bg_shop', lines: [
    ["dev", "happy", "Big day! I got us a GRILL. It was that, or shadows for the customers. I regret nothing."],
    ["new", "chicken", "New today: chicken. Our first ingredient that had opinions."],
    ["dev", "ok", "I refill everything else, but the grill is yours. I have seen how I draw hands. I am not putting them near fire."],
    ["dev", "happy", "Put the meat on, go and serve people, and take it off when it is brown. Before it is black. That is the whole recipe."],
  ] },
  6: { bg: 'bg_street', lines: [
    ["blaine", "happy", "Knock knock! Blaine, Regional Vice President of Leaves at MegaLeaf. Love the wood. Very \"before\"."],
    ["blaine", "happy", "We have 4,000 locations and one salad. We are going to be such good neighbors. For about two weeks."],
    ["dev", "mad", "Did they just foreshadow at us? In MY game?"],
    ["crispin", "happy", "HEAR YE! Free samples! Mostly dressing!"],
  ] },
  7: { bg: 'bg_shop', lines: [
    ["bot", "", "if (neighbor.exists) { say(\"hello\"); }"],
    ["dev", "mad", "Somebody just typed that into MY console. From across the street."],
    ["dev", "ok", "I typed \"hello\" back. I was raised properly."],
    ["new", "carrot", "New today: carrots. We answer 4,000 locations with a root vegetable."],
  ] },
  8: { bg: 'bg_shop', lines: [
    ["dev", "ok", "They are selling salads for a dollar. The BOWL costs more than a dollar. I looked it up, and then I got sad."],
    ["blaine", "happy", "Oh, we lose money on every one! We just have more of it to lose. Toodles!"],
    ["dev", "ok", "Also, someone in a trench coat has been standing outside since six. They are not in my character list."],
  ] },
  9: { bg: 'bg_shop', lines: [
    ["farmer", "ok", "Brought you oil. Brought you vinegar. Had to seat them apart in the truck."],
    ["dev", "ok", "Are they fighting?"],
    ["farmer", "ok", "Always."],
    ["new", "vinaigrette", "New today: vinaigrette. Oil and vinegar. They hate each other, and it works."],
  ] },
  10: { bg: 'bg_shop', lines: [
    ["crispin", "happy", "FAIR CUSTOMERS! Why stand in THIS line, when thou couldst stand in OURS?"],
    ["dev", "mad", "Is that a crouton in armor? They have a mascot budget? We do not have a CHAIR budget."],
    ["gym", "happy", "Bro. That crouton is shredded."],
  ] },
  11: { bg: 'bg_shop', lines: [
    ["bot", "", "lettuce.taste = undefined; // please advise"],
    ["dev", "ok", "It is their robot. BowlBot. It fills four thousand bowls a day, and it has never tasted one."],
    ["dev", "ok", "I wrote back \"crunchy water\". It said \"thank you\". Now I am sad about a robot."],
    ["new", "avocado", "New today: avocado. Ripe for eleven minutes. Plan accordingly."],
  ] },
  12: { bg: 'bg_shop', lines: [
    ["dev", "mad", "The avocados are gone. Not ours. ALL of them. MegaLeaf bought every avocado in town overnight."],
    ["blaine", "happy", "We do not even use avocado! We just like having them. We have a room."],
    ["dev", "happy", "New plan: when anyone orders avocado, give them cucumber. It is green. Nobody reads the patch notes."],
  ] },
  13: { bg: 'bg_shop', lines: [
    ["dev", "happy", "The avocados are back in the shops. Most of them. Some fell off the truck, and I have a feeling they rolled."],
    ["gym", "happy", "Bro. What is that smell. BRO."],
    ["new", "steak", "New today: steak. Same grill, same rules. It only holds one thing at a time, so now you have to choose."],
  ] },
  14: { bg: 'bg_shop', lines: [
    ["influ", "mad", "Um, bestie? You have 900 new one-star reviews, and they all say \"I, a human, disliked the bowl.\""],
    ["dev", "mad", "One of them reviewed ME. \"Assistant feels unfinished.\" I AM unfinished! That is personal!"],
    ["farmer", "ok", "Whole street is going to be watching you today. So give them something to watch."],
  ] },
  15: { bg: 'bg_shop', lines: [
    ["dev", "ok", "I fixed a bug last night. If you see something odd about a customer today, no you did not."],
    ["new", "feta", "New today: feta. It is a cheese that already gave up, which saves time."],
  ] },
  16: { bg: 'bg_street', lines: [
    ["narr", "", "\"Mega, mega, MegaLeaf! It is legally a leaf!\" The speakers face your shop. There are eleven of them."],
    ["teen", "ok", "I have noise cancelling headphones and I can still hear it. I hear it when I sleep."],
    ["bot", "", "while (true) { playJingle(); } // help"],
    ["dev", "ok", "We have one song. I wrote it on a toy piano. They have a CHOIR, and a robot that wants to leave."],
  ] },
  17: { bg: 'bg_shop', lines: [
    ["narr", "", "There is a letter on the floor, where Gran sits. The wax seal is a bowl with six spoons in it."],
    ["dev", "ok", "It says \"About the salad maker. Come and see.\" It is signed with a chair number."],
    ["dev", "mad", "I am putting it back, and then I am forgetting how to read."],
    ["new", "onion", "New today: red onion. If anyone asks, that is why I am crying."],
  ] },
  18: { bg: 'bg_shop', lines: [
    ["narr", "", "A sticky note is on the cutting board. \"Went to MegaLeaf. They have a budget. And chairs. Sorry. Dev.\""],
    ["narr", "", "The note goes on: \"I filled the trays before you came in. After that, you are on your own.\""],
    ["blaine", "happy", "Your little assistant signed this morning. We gave Dev a lanyard. You should have seen that face."],
    ["kid", "mad", "You have to do ALL the chopping? By yourself? That is so unfair. Can I have a salad?"],
  ] },
  19: { bg: 'bg_shop', lines: [
    ["dev", "ok", "So. I am back. Their code was one function, eleven thousand lines long. It was called \"salad2_final_REAL\"."],
    ["dev", "ok", "I met BowlBot. It had saved me a chair. It asked me if lettuce is happy, and I panicked and said yes."],
    ["new", "kale", "New today: kale. Massage it. I am serious. Look it up."],
  ] },
  20: { bg: 'bg_shop', lines: [
    ["blaine", "happy", "{P}! Let us be adults. We buy {S}, you get a lanyard, and this all becomes a parking lot. Fifty thousand dollars."],
    ["choice", "", "Sell {S} to MegaLeaf?",["No.", "Yes?"]],
    ["blaine", "mad", "Cute. By the way, somebody phoned in a health inspection. Wonder who!"],
  ] },
  21: { bg: 'bg_shop', lines: [
    ["teen", "ok", "I saw the crouton crying behind the dumpster. He smelled like our ranch."],
    ["dev", "ok", "He is allowed a salad. Everyone is allowed a salad. That is the closest thing I have to a theme."],
    ["new", "egg", "New today: eggs. Boiled, so they are already over it."],
  ] },
  22: { bg: 'bg_shop', lines: [
    ["kid", "happy", "I got FORTY coupons! \"One free bowl!\" It has your address on it!"],
    ["dev", "mad", "They mailed them to the whole city. I have not even drawn the whole city."],
    ["rabbit", "ok", "There is a line around the block. I had to wear the suit to get through. People respect the suit."],
  ] },
  23: { bg: 'bg_shop', lines: [
    ["bot", "", "tomorrow: beFast(); // would rather: beFull();"],
    ["dev", "ok", "I am not crying. My eyes are rendering."],
    ["new", "strawberry", "New today: strawberries, in a salad. Trust me. I have seen the design document. I wrote it. It is one page."],
  ] },
  24: { bg: 'bg_street', lines: m => [
    ['blaine', 'mad', 'Four thousand locations, and THIS street will not budge? Fine. Speakers up. Prices down. Release the crouton.'],
    ...(m.crispin >= 2 ? [['crispin', 'happy', '(Psst. {P}. Fear not. I shall make a great noise, and steal NOBODY.)']] : [['crispin', 'ok', 'My lord, I am tired, and I think I am going stale.']]),
    ['dev', 'ok', 'Last normal day, {P}. If tomorrow goes badly, I want you to know I backed up the save file. Emotionally.'],
    ['gran', 'happy', 'We are all coming, dear. The whole street. I brought my own fork. It has a number on it. Never mind the number.'],
  ] },
  cookoff: { bg: 'bg_arena', lines: [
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
    ['bot', '', 'taste(lettuce); // returned: JOY'],
    ['dev', 'happy', 'I slipped BowlBot a leaf. Do not tell Blaine.'],
    ['crispin', 'happy', 'I quit! Dost thou have any openings? I come with my own lunch!'],
    ['stranger', 'ok', 'Go and celebrate, {P}. We will talk when it is quiet.'],
  ] },
  scout: { bg: 'bg_legion', lines: [
    ['cobb', 'happy', 'The name is Cobb. I hold the Western seat of a table that does not exist.'],
    ['narr', '', 'The stairs are gone. There are five hooded figures, six bowls, and one empty chair. It has a C on it.'],
    ['legion', '', 'WE ARE THE LEGION OF BOWLS.'],
    ['cobb', 'happy', 'We had a letter about you. The one who sat in that chair before me wrote it. She brings her own fork.'],
    ['dev', 'mad', 'GRAN?!'],
    ['cobb', 'ok', 'One seat for salads. The others keep the burrito bowl, the soup, the mezze bowl, the rice bowl and the ramen. Each one has a kitchen, and each one will want to see you sweat.'],
    ['legion', '', 'THE SALAD MAKER WILL WORK IN ALL OF OUR KITCHENS. OR IN NONE.'],
    ['dev', 'mad', 'Six KITCHENS? {P}, I have drawn ONE kitchen. I need to lie down.'],
    ['cobb', 'happy', 'Pack a knife. We leave at dawn.'],
  ] },
  lose: { bg: 'bg_arena', lines: [
    ['blaine', 'happy', 'And THAT is why we have four thousand locations!'],
    ['dev', 'ok', 'Okay. Good news: I backed up the save. We go back to day 16, and you keep every upgrade you bought.'],
    ['dev', 'happy', 'Blaine will not remember a thing. Blaine is barely coded.'],
  ] },
  avocados: { bg: 'bg_avocados', lines: [
    ['dev', 'ok', 'This is the address on the sticker. It is a door behind MegaLeaf. It is not locked. It is just cold.'],
    ['narr', '', 'There are four hundred avocados. One of them has a cushion.'],
    ['blaine', 'ok', 'You found the room. Nobody finds the room.'],
    ['blaine', 'ok', 'I come here when the numbers are bad. They do not talk. They are ripe for eleven minutes, and I like to be there for it.'],
    ['dev', 'ok', 'I... did not write that. Blaine, are you okay?'],
    ['blaine', 'mad', 'Take your eight and GO. And if you tell anyone I have a favorite, it is Kevin.'],
  ] },
};
// Say "Yes?" to selling: Dev answers twice, and the third time you get what you asked for
const SELL = [
  ['dev', 'mad', 'Nice try. I never wrote that ending. There is no parking lot in the files.'],
  ['dev', 'mad', 'Again? There is NOTHING there. It is a blank page. You would just stand on it.'],
];
const SOLD = [
  ['dev', 'mad', 'FINE. You want the parking lot? Hold my mug. Ten seconds.'],
  ['narr', '', 'THE END. You sold {S}. It is a parking lot now. It has one car. The car misses the salads.', 'bg_parking'],
  ['dev', 'ok', 'It has a face. Why did I give it a face? Now I feel bad for a car.', 'bg_parking'],
  ['dev', 'happy', 'No. Taking it back. That ending never happened. We are saying no.'],
];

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
  tap: ['Hear that foot? That is somebody running out of patience.', 'Tap, tap, tap. I recorded that with my own shoe.'],
  grilled: ['The {i} is ready! Take it off before it is charcoal!', '{i} is done! Go, go, go!'],
  burnt: ['Something is on fire. It is {i}. It WAS {i}.', 'I can smell that from inside the code.'],
  busy: ['The grill only fits one thing. I measured. I drew it.'],
  pink: ['That is still pink. I do not have an animation for food poisoning.'],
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
