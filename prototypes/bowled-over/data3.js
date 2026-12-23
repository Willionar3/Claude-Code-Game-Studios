// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do a cat, your own decor and friends at the tables make the shop feel like yours?
// Date: 2026-12-23
// Words for the cozy side of the shop: named bowls, decor, talk at the tables, the cat, and Dev's hidden files.
// The code that uses them is cozy.js. {P} is the player's name and {S} the shop's.
'use strict';
// ==== Named bowls. Any amounts count, as long as these and nothing else are in there. ====================
// hint is what the book says before you find it
const RECIPES = [
  { id: 'dayone', name: 'The Day One', r: ['lettuce', 'tomato', 'cucumber', 'ranch'], hint: 'Everything you knew how to make on your very first day.', dev: 'All four of the first things I ever drew. That is not a salad, that is a birthday.' },
  { id: 'dropped', name: 'The Dropped Sandwich', r: ['lettuce', 'tomato', 'crouton', 'ranch'], hint: 'It was a sandwich. Then it met the floor. White sauce hides the rest.', dev: 'Five second rule. The recipe.' },
  { id: 'lawsuit', name: 'The Lawsuit', r: ['lettuce', 'chicken', 'crouton', 'ranch'], hint: 'A famous emperor\'s salad, with the bird. We may not print his name.', dev: 'Any likeness to a famous salad is an accident. I am reading this off a card.' },
  { id: 'traffic', name: 'The Traffic Light', r: ['tomato', 'carrot', 'lettuce'], hint: 'Red. Orange. Go.', dev: 'Please do not eat this at a crossing.' },
  { id: 'gran', name: 'The Gran', r: ['lettuce', 'cucumber', 'vinaigrette'], hint: 'Two quiet green things, oil first, then vinegar. It was settled by a vote.', dev: 'She cried a little when she saw the name. Then she sent it back for more vinegar.' },
  { id: 'mortgage', name: 'The Mortgage', r: ['avocado', 'crouton', 'tomato'], hint: 'The reason you rent, on toast, with something red.', dev: 'Costs four dollars today and a house later.' },
  { id: 'postcard', name: 'The Postcard', r: ['tomato', 'cucumber', 'feta', 'vinaigrette'], hint: 'Red, cool, crumbly and sour. Wish you were here.', dev: 'I have never been on a vacation. I have been on this bowl.' },
  { id: 'standoff', name: 'The Standoff', r: ['steak', 'onion', 'crouton', 'ranch'], hint: 'High noon. Beef on toast, tears, and ranch. Obviously ranch.', dev: 'This bowl is not big enough for the four of them.' },
  { id: 'truck', name: "June's Truck", r: ['kale', 'carrot', 'onion'], hint: 'What rolls around in the back when June takes a corner: curly, orange, purple.', dev: 'June says it tastes like Tuesday. June means it kindly.' },
  { id: 'cobb', name: 'The Cobb', r: ['lettuce', 'tomato', 'chicken', 'egg', 'avocado'], hint: 'A man with a very big hat knows this one. Bird, egg, green fat, red thing, leaf.', dev: 'Huh. I did not name that one. It was already called that when I opened the file.' },
  { id: 'crumbs', name: "The Knight's Snack", r: ['lettuce', 'egg', 'ranch'], hint: 'What a knight made of bread orders when nobody is looking.', dev: 'He said it was for courage. He had seconds. For courage.' },
  { id: 'legday', name: 'Leg Day', r: ['chicken', 'steak', 'egg'], hint: 'Rex dreams about it. No plants were involved.', dev: 'Legally I have to call this a salad. I do not know which law.' },
  { id: 'breakup', name: 'The Breakup', r: ['onion', 'strawberry', 'vinaigrette'], hint: 'Something to cry about, something sweet, and something bitter poured over it.', dev: 'I made this one in 2019. Different kitchen. Same feeling.' },
  { id: 'garden', name: 'The Overgrown Garden', r: ['lettuce', 'kale', 'cucumber', 'avocado'], hint: 'Four greens. Nothing else dares.', dev: 'My monitor thinks it is broken.' },
];
const TASTE = {
  no: ['It is food. That is my whole review.', 'Hm. Tastes like nobody ever wrote this one down.', 'I have eaten worse. I have eaten my own code.', 'No name for that one. Maybe there should not be.'],
  warm: ['Ooh. Close. Something in there is part of something.', 'Almost! It has a name on the tip of its tongue.'],
  hot: ['SO close. One thing off. One!', 'That is one ingredient away from being famous.'],
  know: ['Yep. That is {i}. Still good.'],
};

// ==== Decor. Four places in the shop, three things for each. say: who mentions it, and how. ===============
// guest: someone from the street who only comes in when you have it up. They tip twice as much
const DECOR = [
  { id: 'wall_leaves', slot: 'wall', name: 'Leaf wallpaper', cost: 40, gripe: 'Wallpaper. Over my planks. I drew every one of those planks.', say: { farmer: 'Your wall needs watering.', gran: 'I had that wallpaper once, dear. And that husband.' } },
  { id: 'wall_stripes', slot: 'wall', name: 'Ice cream stripes', cost: 60, gripe: 'It looks like we sell ice cream. People will ask. YOU can tell them.', say: { kid: 'Do you have ICE CREAM now?!', beard: 'Stripes. Bold. I liked stripes before.' }, guest: { who: 'uncle', hello: ['Stripes! Finally, a room with some appetite.', 'I told my whole family about this wall.'], happy: ['Beautiful bowl, beautiful wall!'] } },
  { id: 'wall_night', slot: 'wall', name: 'Midnight bowls', cost: 85, gripe: 'Little bowls in space. Fine. FINE. I love it. Tell no one.', say: { influ: 'This wall is my whole feed now.', punk: 'Finally, a wall with the right attitude.' } },
  { id: 'lamp_paper', slot: 'lamp', name: 'Paper lanterns', cost: 30, gripe: 'I spent nine hours on the old lamps. Nine. I am fine.', say: { influ: 'Okay, THIS is the good light.', teen: 'The light in here is weirdly nice.' } },
  { id: 'lamp_disco', slot: 'lamp', name: 'Disco balls', cost: 65, gripe: 'Two of them. In a salad shop. You did that on purpose.', say: { gym: 'BRO. Cardio lighting.', suit: 'Why is there a dot on my quarterly report?' }, guest: { who: 'brolly', hello: ['Third place, city finals, 1979. I saw the lights and my feet came in.', 'My feet are here again. The rest of me is hungry.'], happy: ['Still got it. The salad, I mean. And me.'] } },
  { id: 'lamp_forks', slot: 'lamp', name: 'Fork chandeliers', cost: 90, gripe: 'It is made of forks. If one falls, that is a feature.', say: { gran: 'I count ten forks, dear. I always count the forks.', farmer: 'We hang those the other way up.' }, guest: { who: 'violin', hello: ['Your ceiling is in tune. Nobody\'s ceiling is ever in tune.', 'The forks hum when the door shuts. Did you know?'], happy: ['A perfect fifth. In a bowl.'] } },
  { id: 'plant_cactus', slot: 'plant', name: 'Party cactus', cost: 25, gripe: 'It is wearing a hat. I gave it the hat. That one is on me.', say: { punk: 'That cactus is the only one here who gets me.', kid: 'Is it the cactus\'s BIRTHDAY?' } },
  { id: 'plant_monstera', slot: 'plant', name: 'Big leafy friend', cost: 45, gripe: 'A plant with holes. We paid extra for the holes.', say: { beard: 'Ah. The big one. I had one before they had holes.', suit: 'It has grown since Tuesday. I respect that.' }, guest: { who: 'hiker', hello: ['I saw a jungle through your window and got off the trail.', 'I have hiked past this door for a year. Then you grew a forest.'], happy: ['Best thing I ever ate indoors.'] } },
  { id: 'plant_flamingo', slot: 'plant', name: 'Plastic paradise', cost: 55, gripe: 'It is plastic. So is everything here. We are all pixels, friend.', say: { teen: 'The flamingo is judging me and it is right.', gym: 'Bird does one leg only. Respect.' }, guest: { who: 'florist', hello: ['Is that a PLASTIC flower? It is wonderful. I am not allowed to say that.', 'I sell real ones next door. Do not tell them I was here.'], happy: ['Fresh! Unlike your flowers.'] } },
  { id: 'poster_cat', slot: 'poster', name: '"Hang in there"', cost: 20, gripe: 'Now there are two of them. One of them is a bug.', say: { gran: 'He is still hanging in there. Good boy.', suit: 'That poster got me through a merger.' } },
  { id: 'poster_lettuce', slot: 'poster', name: 'The Romaines, live', cost: 35, gripe: 'They split up. Creative differences. One of them wilted.', say: { punk: 'I saw them in a crate behind the market. Changed my life.', teen: 'Wait, you know the ROMAINES?' } },
  { id: 'poster_sea', slot: 'poster', name: '"Go away"', cost: 50, gripe: 'You want customers, and you bought a sign that says "go away".', say: { beard: 'I went there before the water did.', influ: 'Is that real? Can I tag it?' }, guest: { who: 'mail', hello: ['Nine years on this route, and nobody ever sent ME a beach.', 'Just looking at the beach. And lunch. Lunch and the beach.'], happy: ['I am putting a stamp on this and mailing it to myself.'] } },
];
const SLOTS = { wall: 'Walls', lamp: 'Lamps', plant: 'Plants', poster: 'Poster' };

// ==== The tables. Each pair has four talks, and after the fourth they are friends ==========================
const TALKS = {
  'gran+punk': [
    [['gran', 'Is that a nail in your ear, dear?'], ['punk', 'It is a statement.'], ['gran', 'It is a nail.']],
    [['punk', 'What do you knit, then?'], ['gran', 'A cover for my fork.'], ['punk', '...Metal.']],
    [['gran', 'I made you something. It has skulls.'], ['punk', 'They are smiling.'], ['gran', 'They had a nice time.']],
    [['punk', 'My band needs a drummer.'], ['gran', 'I have two spoons and no plans.'], ['punk', 'You are SO in.']] ],
  'kid+rabbit': [
    [['kid', 'Are you a real rabbit?'], ['rabbit', 'I am a real accountant.'], ['kid', 'Whoa.']],
    [['kid', 'Do you want my carrot?'], ['rabbit', 'I am allergic.'], ['kid', 'That is the saddest thing.']],
    [['kid', 'I told my class about you.'], ['rabbit', 'What did they say?'], ['kid', 'They want to come to your taxes.']],
    [['rabbit', 'I have a spare suit. It is small.'], ['kid', 'Can I be a rabbit TOO?'], ['rabbit', 'It comes with paperwork.']] ],
  'beard+suit': [
    [['suit', 'You are in my light.'], ['beard', 'I was in it first.']],
    [['beard', 'You eat very fast.'], ['suit', 'You eat like it is a museum.']],
    [['suit', 'Fine. What is a "note" in a tomato?'], ['beard', 'Close your eyes.'], ['suit', '...Oh.']],
    [['suit', 'I made pickles.'], ['beard', 'On purpose?'], ['suit', 'It took nine days. I did not send one email.']] ],
  'farmer+teen': [
    [['farmer', 'What are you looking at in there?'], ['teen', 'A video of a farm.'], ['farmer', 'I have one of those.']],
    [['teen', 'Is it loud? Like, at night?'], ['farmer', 'There is one owl. He has opinions.']],
    [['farmer', 'I got a phone.'], ['teen', 'You are holding it upside down.'], ['farmer', 'The owl looks better this way.']],
    [['teen', 'So I drove your tractor and nothing broke.'], ['farmer', 'One fence.'], ['teen', 'One SMALL fence.']] ],
  'gym+influ': [
    [['influ', 'Can you hold my phone?'], ['gym', 'How many reps?']],
    [['gym', 'Film my left side. It is my leg side.'], ['influ', 'Everyone has a leg side?']],
    [['influ', 'Your video got nine likes!'], ['gym', 'NINE people, bro?'], ['influ', 'One is your mom.']],
    [['gym', 'I turned my phone off today.'], ['influ', 'Me too. It is so quiet.'], ['gym', 'Bro. I can hear lettuce.']] ],
  'gran+suit': [
    [['gran', 'You are late for something, dear.'], ['suit', 'I am always late for something.']],
    [['suit', 'What did you do for work?'], ['gran', 'I sat in a chair and voted.'], ['suit', 'Same.']],
    [['gran', 'You smiled at that cucumber.'], ['suit', 'It was a good cucumber.']],
    [['suit', 'Do you have a minute?'], ['gran', 'I have all of them, dear.'], ['suit', 'Can I borrow some?']] ],
  'gym+kid': [
    [['kid', 'Can you lift this table?'], ['gym', 'With you on it, little bro.']],
    [['gym', 'What do YOU bench?'], ['kid', 'My backpack.'], ['gym', 'Respect. Those are heavy.']],
    [['kid', 'I ate the kale.'], ['gym', 'ALL of it?'], ['kid', 'I am so strong now.']],
    [['kid', 'You are my show and tell.'], ['gym', 'Bro. I wore a tie.']] ],
  'punk+teen': [
    [['teen', 'Is that your real hair?'], ['punk', 'Is that your real face?'], ['teen', 'Unfortunately.']],
    [['punk', 'What are you listening to?'], ['teen', 'You, sadly.'], ['punk', 'Good answer.']],
    [['teen', 'I wrote a song. It is bad.'], ['punk', 'How bad?'], ['teen', 'Two chords.'], ['punk', 'That is one too many.']],
    [['punk', 'First gig Friday. Gran is on spoons.'], ['teen', 'I will be sick. I will be there.']] ],
};
const SMALLTALK = [
  ['Is it always this green in here?', 'It is a salad shop.'], ['Did you see the cat?', 'The helper says there is no cat.'], ['Good bowl?', 'I am not sharing.'], ['I come here for the chairs.', 'They are fine chairs.'],
  ['Have you been across the street?', 'Once. It smelled like a printer.'], ['You have something on your chin.', 'That is lunch.'], ['Same time tomorrow?', 'I live upstairs.'], ['What did yours taste like?', 'Like someone cared.'],
];
const HI = { gran: 'Sit down, dear. Oh. You are working.', gym: 'Bro. This chair. Great form.', teen: 'I am not crying. It is the onions.', suit: 'I am SITTING. On a weekday.', kid: 'I am saving this crouton for later!', beard: 'I am pairing it with silence.', punk: 'I am not relaxing. I am loitering.', farmer: 'Feet up. First time since March.', rabbit: 'The tail makes chairs difficult.', influ: 'No photos. I am just eating. Weird, right?' };
const PALS = ['Strangers', 'They talked', 'They save each other a seat', 'Nearly friends', 'Friends'];

// ==== The cat. Dev calls it a bug, so that is its name ====================================================
const CAT = {
  first: ['There is a cat. I did not draw a cat. {P}, that is a BUG.', 'Do not pet the bug. You will encourage it.'],
  nap: ['The bug is lying in the {i}. I am filing a report.', 'It is asleep in the {i}. Move it. Gently. For science.', 'Why the {i}? There is a whole floor!'],
  pet: ['It is purring. Bugs do not purr. I need to look something up.', 'Stop petting the bug. ...Is it soft?', 'I tried to delete it. It sat on the delete key.', 'Works as intended? By WHO?'],
  chase: ['The bug chased the crouton off! I am closing the bug report.', 'Did you SEE that? Good bug. I mean, bad code. Good bug.'],
  night: 'The bug sleeps on the receipts. I have stopped asking.',
};
const TOSSED = ['Did you TOSS that? It is all mixed!', 'Dressing in every bite. Who are you?', 'Shaken like you meant it.'];
const TOSS_TIP = 'New trick: grab the bowl and shake it, and people tip more. Dressing goes on in a zigzag now. Get some on everything.';

// ==== Dev's hidden files. They come out in this order, wherever you find them ============================
const FILES = [
  ['readme.txt', ['If you are reading this, you clicked on something that was not a button. I do that too.', 'This folder is not part of the game. Please do not look for the other nine.']],
  ['cast.txt', ['GRAN: real. The stool by the door, tap water, stayed until four.', 'MS. PARK: real. Four minutes, every single day.', 'HAROLD: I promised not to say.', 'I did not make these people up. I just remembered them.']],
  ['milk_crate.txt', ['I could chop before I could spell.', 'He gave me the lettuce, because you cannot really hurt lettuce. I stood on a milk crate to reach the board.', 'That is why I am drawn a little short.']],
  ['names_for_the_game.txt', ['Lettuce Begin', 'Salad Days', 'Romaine Calm', 'Bowled Over   <- this was the name on HIS sign. Ask him first.']],
  ['window.txt', ['The window in the shop is the window from the shop. I counted the tiles from an old photo.', 'The lamps took nine hours, because I could not remember the color, and I did not want to call and ask.']],
  ['across_the_street.txt', ['They opened when I was eleven. Big sign. Salads for a dollar.', 'Dad said, "Good. Now there are two places to eat."', 'He believed that for about a year.']],
  ['chairs.txt', ['I went in there once. I was twelve. They had really good chairs.', 'I had a free sample, and I did not tell him. I smelled like their dressing.', 'He only asked me if it was any good.']],
  ['last_day.txt', ['On the last day he filled every tray before I came in. For a lunch that nobody was coming to.', 'I asked him why. He said, "You open like it is a good day."', 'So I fill the trays before you come in.']],
  ['why.txt', ['You can win this one.', 'I checked. It is hard, and they cheat, but you can win it.', 'That is the whole game. That is the only thing I actually made.']],
  ['unsent_message.txt', ['Dad, I made a thing. It has everybody in it except you. I could not get you right.', 'Do you want to come over and play it?', '// TODO: press send']],
];
STORY.home = { bg: 'bg_counter', lines: [
  ['narr', '', 'There is no code on Dev\'s console this morning. There is an address.'],
  ['dev', 'ok', 'It is a laundromat now. But I had the photo, so I drew the rest.'],
  ['narr', '', 'Six stools. A chopping board. A milk crate. Somebody has filled every tray.'],
  ['dad', 'ok', 'You made the counter too clean.'],
  ['dev', 'mad', 'I can add dirt. I can add SO much dirt.'],
  ['dad', 'happy', 'So where do I press?'],
  ['narr', '', 'He plays until day nine. He talks to Gran for twenty minutes. She only has about six lines.'],
  ['dad', 'ok', 'That big place across the street. Can you really beat it?'],
  ['dev', 'ok', 'You can. I checked.'],
  ['dad', 'ok', 'I liked their chairs too, you know.'],
  ['dev', 'mad', 'You went IN there?'],
  ['dad', 'happy', 'Twice.'],
  ['dad', 'ok', 'And who is this one, who fills the trays before anybody comes in?'],
  ['dev', 'ok', 'That is nobody. That is just the assistant.'],
  ['dad', 'happy', 'He is good. Keep him.'],
  ['dev', 'happy', '{P}. Thank you for clicking on things that were not buttons.'],
] };
