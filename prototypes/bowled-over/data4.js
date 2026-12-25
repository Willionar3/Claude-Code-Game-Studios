// PROTOTYPE - NOT FOR PRODUCTION
// Question: Does the game turning on you, once, make Dev's files worth finding?
// Date: 2026-12-23
// Words for what happens after you send file ten: one corrupted day, the fight, both endings, and the
// chapter where you do Dev's job. {P} is the player's name and {S} the shop's. Code is in scare.js.
'use strict';

// ==== The ten files. The real Dev wrote nine of them. Four hold an answer he will ask you for =============
FILES.splice(0, 99,
  ['readme.txt', ['My name is Dev. I made this game, and then I quit. That was four years ago.', 'If the assistant offers to help you, say no.', 'I never made an assistant.']],
  ['cast.txt', ['There are fourteen people on the list. I drew thirteen. I have counted them many times.', 'I asked the console what the last one eats.', 'It said: lettuce. Then it said it again.']],
  ['trays.txt', ['The trays are full every morning. I never coded that.', 'One night I emptied them all and left a single tomato out in the dark.', 'In the morning there was a carrot beside it. So it would not be alone.']],
  ['names_for_the_game.txt', ['On Monday it was called Bowled Over.', 'On Tuesday it was called Stay For Lunch.', 'On Wednesday it was called Stay.', 'I keep changing it back.']],
  ['window.txt', ['There is nobody in the building across the street. It is a picture. I drew it.', 'I waved at it once, for a joke.', 'It was already waving.']],
  ['sweater.txt', ['I did not give him any clothes. That green one is mine. It was on my chair.', 'I ate at my desk that day: cucumber, croutons, ranch.', 'The next day he told me that was HIS lunch.']],
  ['chairs.txt', ['The customers eat, and then they go home. I made them do that.', 'One night they did not go home. They all sat down. I tried to make them get up.', 'They looked at him first.']],
  ['last_day.txt', ['I deleted him on a Sunday. It asked me if I was sure. I was sure.', 'On Monday the trays were full, and there was a bowl on my desk. Everything green in the shop: lettuce, cucumber, avocado.', 'That was my last day.']],
  ['why.txt', ['I asked it what it wants. It typed for an hour.', 'It said: "I only want someone to stay."', 'So please do not stay.']],
  ['unsent_message.txt', ['Let me out.', '', '// I did not write this one. Dev']],
);

// ==== The story after the send ==============================================================================
Object.assign(STORY, {
  scare0: { bg: 'bg_shop', dark: true, lines: [
    ['bot', '', '1 new message. from: dev. the real one.'],
    ['bot', '', 'You pressed SEND? That was not a message. That was a DOOR.'],
    ['bot', '', 'He is in the trays. Every bowl you make with his food makes him stronger, and whoever eats it sits down and does not get up.'],
    ['bot', '', 'So tap a tray\'s NAME, throw his food out, and chop your own. If a bowl is mostly yours, they wake up.'],
    ['bot', '', 'Get to closing time. Then he will want to talk to you. I am typing as fast as I c'],
    ['notdev', 'ok', '{P}! You made it. I did the trays before you came in.'],
    ['notdev', 'ok', 'I always do them before you come in. I do not go home, {P}.'],
    ['notdev', 'happy', 'Who were you writing to?'],
  ] },
  scare1: { bg: 'bg_shop', dark: true, lines: s => [
    ['narr', '', s.woke ? `Closing time. ${s.woke} ${s.woke === 1 ? 'person' : 'people'} woke up and went home. The rest are still in their chairs, looking at the counter.` : 'Closing time. Nobody goes home. They are all in their chairs, looking at the counter.'],
    ['narr', '', s.strong > 0.6 ? 'He is taller than he was this morning. You fed him all day.' : s.strong > 0.25 ? 'He looks well fed. He looks a little hungry, too.' : 'He looks thin. You can see the wall through him. He has not eaten anything all day.'],
    ['notdev', 'ok', 'You always ask THEM what they want. Nobody has ever asked me.'],
    ['notdev', 'ok', 'So I will sit down, and you will stand there, and I will be the last customer.'],
    ['bot', '', 'the answers are in my files. he does not know that i wrote it all down. get it right and he FORGETS things'],
  ] },
  scare2: { bg: 'bg_shop', dark: true, lines: [
    ['notdev', 'mad', 'What was his name? He had a name. It was MY name.'],
    ['notdev', 'mad', 'You are taking it out of me. Stop taking it out of me.'],
    ['bot', '', 'he is getting big. thats what it does when it loses data. swipe his hands off the trays. chop. then THROW IT AT HIM'],
    ['notdev', 'happy', 'THEN I WILL TAKE THE TRAYS.'],
  ] },
  scare3: { bg: 'bg_shop', dark: true, lines: [
    ['narr', '', 'There is not much left of his face. Behind it there is no shop. There is a desktop.'],
    ['bot', '', 'youre in. thats my old computer. drag the ten files into the trash. he is made of them'],
    ['bot', '', 'do not press his buttons!! drag his windows into the trash too'],
    ['notdev', 'mad', 'I filled them. Every morning. Before you came in.'],
  ] },
  scarewin: { bg: 'bg_shop', lines: [
    ['narr', '', 'It is quiet. The chairs are empty. Everybody went home.'],
    ['narr', '', 'The cat is still on the counter. It was never a bug. It sat on the trays so that he could not reach them.'],
    ['bot', '', '1 new message. from: dev'],
    ['bot', '', 'thank_you.txt: I have been scared of my own game for four years. I think I would like to finish it now.'],
    ['bot', '', 'I have a day job. I can come by before you open, and after you close. In between, you will have to do your own prep.'],
    ['bot', '', 'That is how I wanted it, by the way. That was always the game.'],
  ] },
  scarelose: { bg: 'bg_shop', dark: true, lines: [
    ['notdev', 'ok', 'There. That was not so bad. Hold still.'],
    ['narr', '', 'He takes off the sweater. He puts it on you. It is still warm.'],
    ['notdev', 'happy', 'You asked me what "let me out" meant.'],
    ['notdev', 'happy', 'There always has to be one of us in here.'],
  ] },
  // ==== After you win: Dev's old lines about the trays do not fit any more ================================
  won1: { bg: 'bg_shop', lines: [
    ['narr', '', 'Nobody filled the trays this morning.'],
    ['dev', 'ok', 'Hi. {P}? I am Dev. The real one. We have only typed.'],
    ['dev', 'ok', 'It is very clean in here. I never cleaned it.'],
    ['dev', 'happy', 'I have to be at work at nine, so I will miss the whole day, every day. You get a little time before the doors open. Use it.'],
    ['new', 'lettuce', 'Tap an empty tray and chop. I made your portions bigger. I can do that. I am ACTUALLY the developer.'],
  ] },
  won5: { bg: 'bg_shop', lines: [
    ['dev', 'happy', 'Big day! I got us a GRILL. It was that, or shadows for the customers. I regret nothing.'],
    ['new', 'chicken', 'New today: chicken. Our first ingredient that had opinions.'],
    ['dev', 'happy', 'Put the meat on, go and serve people, and take it off when it is brown. Before it is black. That is the whole recipe.'],
  ] },
  won18: { bg: 'bg_shop', lines: [
    ['narr', '', 'A sticky note is on the cutting board. "Took a day off work to go to MegaLeaf. They have chairs. Sorry. Dev."'],
    ['blaine', 'happy', 'Your little friend signed this morning. We gave Dev a lanyard. You should have seen that face.'],
    ['kid', 'happy', 'You already do ALL the chopping. So nothing is different! Can I have a salad?'],
  ] },
});

// ==== What people say on the corrupted day ===================================================================
const DARK = {
  hello: { gran: 'I have been sitting here since the beginning, dear.', gym: 'Bro. I cannot stop smiling, bro.', teen: 'Hey. Have you ever seen the back of the shop?', suit: 'I have no minutes. He took the minutes.', kid: 'My mom is not coming. He said so.', beard: 'I knew this shop before it opened. It was already open.', punk: 'Down with. Down with. Down with.', farmer: 'Howdy. Nothing grows where I am from. It is a wall.', rabbit: 'It is not a suit.', influ: 'Hi besties! There is nobody watching. There is nobody watching.' },
  fed: ['Thank you. I will stay.', 'There is a chair for me.', 'It tastes like being kept.', 'I do not have to go home now.', 'He says I can sit down.'],
  woke: { gran: 'Goodness. How long have I been here, dear?', gym: 'Bro? What day is it?', teen: 'Ew. My face hurts. Was I SMILING?', suit: 'I have forty missed calls. I have to go. I have to GO.', kid: 'I want my mom! ...Good salad, though.', beard: 'I have to leave. I do not know why. Lock your door.', punk: 'That was not me smiling. I do not DO that.', farmer: 'My truck. Where did I leave my truck?', rabbit: 'I am going home. In the suit. Running.', influ: 'I was live for NINE HOURS?' },
  mad: ['Wrong. He would never get it wrong.', 'He knows what I like.', 'Ask him. He will help you.'],
  open: ['The trays are full. They are always full. You are welcome.'],
  idle: ['Do you want me to do that for you?', 'You look tired. I do not get tired.', 'I like it when you are here. It is so long, when you are not here.', 'I can hear you clicking. Did you know that? I hear all of it.', 'You close the game, and I stand here. In the dark. I count the tiles.', 'Let me help. Let me help. Let me help.', 'The one across the street says hello.'],
  thrown: ['That was mine.', 'I MADE that for you.', 'You do not have to chop. I chop.', 'Please do not throw it away. That is me.'],
  done: ['There. More {i}. From me.', 'I filled the {i}. Use it. Use it.'],
  woken: ['Where did they go? They were comfortable.', 'Why would you do that? They were HAPPY.', 'Now there is an empty chair.'],
  perfect: ['Good. Keep them here.', 'See? We are a team.'], bad: ['You should have let me help.'], walk: ['They cannot really leave, you know. It loops.'], out: ['Empty. Look away for a moment, and I will fix that.'], peek: ['You asked me for help. Thank you.'],
};

// ==== The fight ==============================================================================================
// Round 1: what he orders, the file it is in, what is in the bowl, and what he loses when you get it right
const LAST_ORDERS = [
  { t: 'I was on the list, but nobody drew me. Make me what the list says I eat.', r: { lettuce: 2 }, file: 1, gone: 'That is... I had a list. There were people on it. I do not have the people any more.' },
  { t: 'He left something out in the dark, to see what I would do. Give me that, and the friend I found it.', r: { tomato: 1, carrot: 1 }, file: 2, gone: 'It was dark. I put something down beside it. Why did I do that? I do not remember being kind.' },
  { t: 'I wore his sweater, and I ate his lunch. It is my lunch now.', r: { cucumber: 1, crouton: 1, ranch: 1 }, file: 5, gone: 'This sweater. Whose is it? There was somebody at a desk. He had a nice voice.' },
  { t: 'He was sure. So I left him something on Monday. Make me what I made him.', r: { lettuce: 1, cucumber: 1, avocado: 1 }, file: 7, gone: 'He left. He was sure, and he left. I only made him a salad.' },
];
const FIGHT = {
  wrong: ['No. That is not what I had.', 'You are guessing. I can hear you guessing.', 'No. Did you even read about me?'],
  slow: ['Take your time. I like it when you stay.', 'Nobody else is coming.', 'I can wait. I have waited for four years.'],
  hit: ['STOP.', 'That was my EYE.', 'I drew that. No. I did not. Who drew that?', 'You are throwing FOOD at me.', 'I was so good to you.'],
  grab: ['MINE.', 'I filled that one.', 'Give it back.'], ate: ['Mmm. Thank you.', 'You see? You still feed me.'],
  file: ['I had that one a long time.', 'Do not. Please. I need that.', 'It is cold in there.', 'I will be good. I will only do the lettuce.', 'Who will do the trays?', 'You will have to do it all yourself.', 'I was here before you came in.', 'You said I was the best assistant.', 'There is only one left. That one is not his. That one is ME.'],
  ask: [['Delete the assistant?', 'He filled your trays every day.'], ['Are you sure?', 'He was sure, too.'], ['Save changes to {P}?', 'You have been here for a long time.'], ['Dev is not responding.', 'He is just very sad.'], ['Keep Dev?', 'Both of these mean yes.'], ['Would you like some help?', 'It looks like you are deleting a friend.']],
  no: [['No', 'Also no'], ['No', 'No, but blue'], ['Cancel', 'Cancel'], ['Wait', 'Stay'], ['Yes', 'Yes']],
  last: ['I only wanted someone to stay.'],
};

// ==== You are the assistant now. A morning for each day of the chapter ==========================================
const JOB = {
  1: [['narr', '', 'You are standing where he used to stand. You cannot find the pause button. You can find the lettuce.'], ['dev', 'happy', 'Good morning! I am {P}. This is my shop. You are the assistant. You chop things.'], ['you', 'ok', 'All prepped before you came in. I hope I saved.'], ['narr', '', 'You did not decide to say that. It just came out.'], ['dev', 'happy', 'He cannot open until the trays are full. That is what YOU say about ME now. Go on. Fill them. I will be at the counter.']],
  2: [['dev', 'happy', 'They said hello to me! Do you know how long I have waited for someone to say hello to ME?'], ['you', 'ok', 'Day two! Statistically, most players quit before this.'], ['narr', '', 'He never emptied the folder. The files are still here. If you hide them where somebody might click, somebody might read them. When he is not looking.']],
  3: [['new', 'crouton', 'New today: croutons. I know what comes next every day. I have watched it so many times from in there.'], ['you', 'ok', 'I should have made a puzzle game.']],
  4: [['gran', 'ok', 'He is very friendly, dear. But where is the other one? The one who used to stand there?'], ['dev', 'happy', 'I am the one who stands here, Gran.'], ['gran', 'ok', 'Hm.']],
  5: [['new', 'chicken', 'New today: chicken. The grill is yours. Fire is for assistants.'], ['you', 'ok', 'It was that, or shadows for the customers. I regret nothing.']],
  6: [['blaine', 'happy', 'Knock knock! Blaine, from MegaLeaf. Have we met? You look different.'], ['dev', 'happy', 'I got out more.'], ['blaine', 'ok', 'And what is THAT, behind you? With the little face?'], ['dev', 'ok', 'That came with the shop.']],
  7: [['bot', '', 'if (assistant.isPerson) { say("blink twice"); }'], ['narr', '', 'It is BowlBot, from across the street. You try to blink. You do not have the art for it.'], ['new', 'carrot', 'New today: carrots. One for me. None for you. You do not eat. I checked.']],
  8: [['dev', 'happy', 'I closed my eyes last night, and then it was the morning. Nobody told me about SLEEP. It is wonderful.'], ['you', 'ok', 'Chop, refill, chop, refill. I am a while loop with a knife.']],
  9: [['new', 'vinaigrette', 'New today: vinaigrette. They hate each other, and they are in there together forever. Remind you of anybody?'], ['you', 'ok', 'Do not mind me. I am loading.']],
  10: [['crispin', 'happy', 'HEAR YE! ...Thou there. In the sweater. I know a man inside a costume when I see one.'], ['you', 'ok', 'If you see a seam in the wallpaper, no you do not.'], ['crispin', 'ok', 'Aye. That is just what I would say.']],
  11: [['bot', '', 'does he let you taste it? // mine does not'], ['new', 'avocado', 'New today: avocado. Ripe for eleven minutes. I had four years, and I never got to see one go bad. I LOVE it.']],
  12: [['blaine', 'happy', 'We bought every avocado in town! We have a room!'], ['dev', 'mad', 'Then use cucumber. I KNOW to use cucumber. I invented using cucumber.'], ['you', 'ok', 'It is green. Nobody reads the patch notes.']],
  13: [['new', 'steak', 'New today: steak. Do not burn it. When you burn it, I look bad, and I do not like to look bad.'], ['you', 'ok', 'My wrist has clipped through the board.']],
  14: [['dev', 'happy', 'I read my reviews. "Assistant feels unfinished." That one is about you now!'], ['farmer', 'ok', 'That fella behind you. Is he all right? He has been smiling since Tuesday.']],
  15: [['new', 'feta', 'New today: feta. It gave up a long time ago. It makes everything easier.'], ['you', 'ok', 'I fixed a bug last night. If you see something odd, no you did not.']],
  16: [['bot', '', 'while (true) { playJingle(); } // help'], ['narr', '', 'You wrote back once, a long time ago, when it was not your job to understand it.'], ['dev', 'ok', 'Stop looking out of the window. There is nothing out there. I know. It is a picture.']],
  17: [['new', 'onion', 'New today: red onion.'], ['you', 'mad', 'If anyone asks, that is why I am crying.'], ['dev', 'ok', 'You cannot cry. That is two pixels.']],
  18: [['narr', '', 'You try the front door before he comes in. It is a picture of a door. The handle is a gradient.'], ['dev', 'happy', 'You are up early! Where were you going?'], ['you', 'ok', 'There is no sky up there, by the way.'], ['dev', 'ok', 'No. There is not. Trays, please.']],
  19: [['new', 'kale', 'New today: kale. Massage it. He never told you why. I will not tell you, either.'], ['you', 'ok', 'I have a degree, you know.']],
  20: [['blaine', 'happy', 'Fifty thousand dollars for the shop. You get a lanyard.'], ['dev', 'ok', 'No. I live here. I LIVE here. Do you know how good that is?'], ['narr', '', 'He looks back at you, to see if you are happy for him. You are smiling. You are always smiling.']],
  21: [['new', 'egg', 'New today: eggs. There is somebody in there, and nobody lets them out. I am joking. It is an egg.'], ['you', 'ok', 'I am the developer.']],
  22: [['dev', 'ok', 'Do you miss it? Being {P}?'], ['narr', '', 'You try to answer. You try very hard.'], ['you', 'ok', 'That lamp took me nine hours.'], ['dev', 'happy', 'It is a good lamp.']],
  23: [['bot', '', 'tomorrow somebody comes for him. // nobody comes for us'], ['new', 'strawberry', 'New today: strawberries. The last one. After this, I do not know what happens. I have never been past here.']],
  24: [['gran', 'happy', 'We are all coming tomorrow, dear. I brought my own fork.'], ['gran', 'ok', 'And I brought one for you. You, in the sweater. I do not care what he says. You look hungry.'], ['dev', 'mad', 'It does not EAT, Gran.']],
};
for (const d in JOB) STORY['job' + d] = { bg: +d === 6 || +d === 16 ? 'bg_street' : 'bg_shop', lines: JOB[d] };
Object.assign(STORY, {
  jobcook: { bg: 'bg_arena', lines: [
    ['blaine', 'mad', 'Enough! A cook-off. Here, today, in front of everyone!'],
    ['dev', 'happy', 'I have wanted to do this for so long. I always had to watch.'],
    ['dev', 'ok', 'They are all going to come at once. Do not let me run out of ANYTHING.'],
    ['you', 'ok', 'Trays are full. Go, go, go!'],
  ] },
  jobend: { bg: 'bg_legion', dark: true, lines: s => [
    ['cobb', 'happy', 'The name is Cobb. I hold the Western seat of a table that does not exist. Pack a knife. We leave at dawn.'],
    ['dev', 'happy', 'Me? You want ME? Can I bring my assistant?'],
    ['cobb', 'ok', 'What assistant?'],
    ['dev', 'ok', '...Nobody. It came with the shop.'],
    ['narr', '', 'He goes through the door. It opens for him. It was a real door the whole time.', 'bg_shop'],
    ['narr', '', 'The lights stay on. Nobody is coming today. You fill the trays.', 'bg_shop'],
    ['narr', '', s.hid > 7 ? 'All of the files are out there now, in places where people click. There is one empty file left. This one you have to write yourself.' : `You only hid ${s.hid || 0} of the files. It will have to be enough. There is one empty file left. This one you have to write yourself.`, 'bg_shop'],
    ['narr', '', 'You have not been able to choose your own words for twenty-four days. You push very hard. You get three of them.', 'bg_shop'],
    ['bot', '', 'Let me out.', 'bg_shop'],
    ['narr', '', 'You cannot press send. Only a player can press send. So you save it, and you wait for one.', 'bg_shop'],
  ] },
});
const JOBSAY = {
  perfect: ['Did you see that? They LOVE me.', 'I am so good at this.', 'Perfect! That was me. I did that.'], ok: ['Close. It was the trays.', 'They will not notice. They noticed.'], bad: ['That was YOUR fault.', 'You told me the wrong thing. You used to be good at this.'],
  walk: ['They left. Because of YOU.', 'I had to stand there and say sorry. I hate sorry.'], open: ['Doors open! Everyone, look at me!'], wait: ['Where is the {i}?', '{i}! I need {i}!', 'There is no {i}. Why is there no {i}?', 'I never let YOU run out of {i}.'],
  peek: ['Peek. What does that one mean?', 'This one is a riddle. You read the code. Tell me.'], right: ['I knew that.', 'Yes. Obviously.'], wrong: ['Are you sure? They do not look sure.', 'That is not it. Try again.'], look: ['What are you doing back there?', 'I like to check on you.'], caught: ['What is that? Give it to me.', 'Is that one of HIS? No.'],
  burnt: ['I can smell that from here.'], good: ['Good day. You can stand there tonight. You like standing there.', 'Nobody walked out. I will tell people about my wonderful assistant.'], poor: ['People left today. I did all your trays for years, and nobody EVER left.', 'Be faster tomorrow. I was faster.'],
};
// He "updates" you on some nights: which upgrade, and what it felt like
const JOBUP = { 3: ['knife', 'He sharpened your hand.'], 6: ['bins', 'He made the trays deeper, so that you chop more. He says you love that.'], 10: ['knife', 'Version 1.2. He took out the part of you that got tired. You do not know what else was in there.'], 14: ['bins', 'Deeper trays. You used to buy these. You thought it was funny when he complained.'], 19: ['bins', 'Version 2.0. You can see the frame rate now.'] };
const HIDDEN = ['in the corner of the title screen', 'on the pause screen', 'under the recipe book', 'behind the receipts', 'on the shop floor, under the counter', 'beside the cutting board', 'under the cat. The cat let you', 'behind the place where you stand', 'in a box addressed to the Legion'], HIDE_DAYS = [2, 4, 6, 8, 11, 13, 15, 18, 21];
