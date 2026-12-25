// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is cooking with your hands, on a streak, for people who order plainly or in riddles, fun in six ways?
// Date: 2026-12-23
// Chapter 2's words and content: six kitchens, their food, regulars, twists, upgrades, stories and clues.
// Story text is written one line each: "#day" starts a morning, "name+ words" is someone speaking
// (+ happy, = calm, - upset), "* words" is the narrator, "?name words" is a clue about that member.
'use strict';
const SEATS = ['cobb', 'marisol', 'dot', 'layla', 'luo', 'sora'], KDAYS = 24, KRETRY = 17, PATH_DAYS = 12;

const KITCHENS = {
  cobb: {
    name: 'Cobb', place: 'The Greenhouse', bowl: 'Salad', does: 'It wakes you up.', how: 'Swipe to plant, swipe to harvest. Serve it fresh.', col: '#456f9c', pal: '#3f7a5a',
    items: { // grow is seconds from seed to ripe
      lettuce: { name: 'Lettuce', day: 1, price: 2, grow: 7 }, radish: { name: 'Radish', day: 1, price: 2, grow: 5 }, tomato: { name: 'Tomato', day: 1, price: 2.5, grow: 9 },
      cucumber: { name: 'Cucumber', day: 3, price: 2.5, grow: 10, note: 'New seeds: cucumber. Slow, but calm about it.' }, carrot: { name: 'Carrot', day: 5, price: 2.5, grow: 12, note: 'New seeds: carrots. You cannot see how they are doing. Trust them.' },
      beet: { name: 'Beet', day: 9, price: 3, grow: 11, note: 'New seeds: beets. They stain everything. I have already lost a sleeve.' }, kale: { name: 'Kale', day: 13, price: 3, grow: 8, note: 'New seeds: kale. It would survive me.' },
      onion: { name: 'Red onion', day: 17, price: 2.5, grow: 13, note: 'New seeds: red onion. Now we can cry for free.' }, strawberry: { name: 'Strawberry', day: 20, price: 4, grow: 15, note: 'New seeds: strawberries. The slowest thing here, and I am including Cobb.' },
    },
    folk: ['hiker', 'biker', 'painter', 'ranger', 'gym', 'farmer', 'kid', 'beard'],
    riddles: [['Something that bites back, on something that does not.', { radish: 1, lettuce: 1 }], ['Red, twice. One grows up, one grows down.', { tomato: 1, radish: 1 }], ['Cool and green, and then greener.', { cucumber: 1, lettuce: 1 }], ['Only things that hide under the ground.', { radish: 1, carrot: 1 }], ['Dessert that thinks it is a salad.', { strawberry: 1, kale: 1 }], ['Everything you have to pull up by the hair.', { carrot: 1, beet: 1, radish: 1 }]],
    twists: { 6: ['heat', 'Heat wave', 'Plants dry out halfway. Swipe a dry bed to water it.'], 10: ['snails', 'Snails', 'Snails on the beds. Swipe them off before they finish lunch.'], 14: ['frost', 'Cold snap', 'Everything grows slower. Plant ahead.'], 18: ['rush', 'The tour bus', 'Nearly everyone comes at once.'], 21: ['snails', 'Snails, again', 'They told their friends. Swipe them off.'], 23: ['heat', 'Heat wave', 'Plants dry out halfway. Swipe a dry bed to water it.'] },
    ups: [['soil', 'piece_sprout', 'Better soil', 'Plants grow 12% faster', [40, 110, 220], ['I drew better dirt. It is the same brown with a story.', 'This dirt has a certificate.', 'I would live in this dirt.']], ['beds', 'bed', 'More beds', 'Two more beds', [70, 190], ['Two more rectangles. I know how to draw those.', 'That is twelve. There is no more floor.']]],
    tips: ['Swipe over empty beds to plant. Swipe over ripe ones to pick.', 'One long swipe can pick three beds. Four, if you are showing off.', 'Any order, any bowl. Tap the person it is for, or drag it to them.', 'Ripe things shine a bit. That was four lines of code and a lot of hope.', 'I am allergic to outside. This is outside with walls.'],
    host: { good: ['That is how I would have done it. Do not tell Gran I said so.', 'People walked out of here awake. Good.'], ok: ['Fair day. The beds are happy, at least.', 'Plant sooner. Pick later. You will get there.'], bad: ['Tough one. I have had worse. I was asleep for it.', 'The plants forgive you. Give me until morning.'] },
    story: `
#1
cobb+ Welcome to the greenhouse. A salad wakes you up. Not coffee. Coffee just tells you that you are awake.
dev- Everything in here is ALIVE. I had to animate things that do nothing but stand there.
cobb= No trays. No fridge. You grow the order while they wait. Plant, wait, pick. Fresh is the whole trick.
#2
cobb= I told the table you were ready. If you are not, we both go home.
dev- You bet your CHAIR on us? You have seen us work!
cobb+ I have. I ate there for a month in a fake coat.
#3
hiker+ Is this the place with the salad that wakes you up? I walked here. From Tuesday.
cobb= Sit down, Wren. No. Stay up. That is the point.
#4
ranger= Cobb. Somebody parked in the red zone at MegaLeaf again. I had to write it up.
cobb= Thank you, Hollis. You can throw that away.
?cobb A MegaLeaf parking ticket with Cobb's plate on it. Two in the morning, last month.
#5
painter+ I have painted this greenhouse forty times. He never asks why. That is why I keep doing it.
dev= Can I see one? Oh. That is better than mine. That is my background, and it is BETTER.
#6
cobb- The creek is low. It is never low in this month.
dev= I did not turn it down. I do not even have a creek slider.
#7
biker= I had a radish once that changed how I ride.
cobb= Slower?
biker+ Gentler.
#8
cobb= Post for the table came here by mistake. I steamed it open. I mean, it opened.
?marisol Marisol's timetable has a stop that is not on any map. Every Thursday: "ML, platform 0."
#9
dev= Who had your seat before you?
cobb+ Your Gran. She threw a fork at me in my interview. It stuck in the door. I got the job because I did not move.
#10
ranger- Found out about your creek. There is a new pipe on the hill. Teal.
cobb= Teal.
dev- I only know one company that uses that hex code.
#11
hiker= I fell asleep in a salad place in the city. A MegaLeaf. I just put my head down and went.
cobb= That is what happens when nothing in the bowl was ever alive.
#12
cobb= Dot rang. She was so quiet that I agreed to something. I do not know what.
?dot Dot asked for MegaLeaf's head office address. "To send a card," she said.
#13
gran+ Hello, dear. I was passing. It is four hundred miles, but I was passing.
cobb- Ma'am. The beds are, I was about to, I can explain the kale.
gran= Stand up straight. You are holding my chair.
#14
cobb= Cold tonight. Colder with half the water. The beds feel it first.
dev+ I gave the plants little scarves. You cannot see them. Performance reasons.
#15
painter= He is up all night, you know. I paint the window at three, and the light is always on.
dev= So the man who wakes everybody up...
painter+ Has not slept in a year. Yes. I called the painting "Irony". He bought it.
#16
cobb= There was a party for MegaLeaf's thousandth store. Somebody sent me a photo. I had questions.
?layla The seating plan at MegaLeaf's party was perfect. It is in Layla's handwriting.
#17
cobb= Blaine came by. Offered to buy the hill, the house and the hat. In that order.
dev= What did you say?
cobb= I said the hat was not for sale.
#18
hiker+ I told some people about this place. They are on a bus. It is a big bus.
cobb+ Then plant like you mean it.
#19
gran= Behind the third bed, dear. There is a tin. I left it there in 1974.
* In the tin there is one lettuce seed. The label says: "For when it matters."
cobb= I have dusted that tin every week. I thought it was mints.
#20
cobb= Turn on the TV. No, the other channel. Luo Min is on.
?luo Luo Min described MegaLeaf's new menu on air. A week before it came out.
#21
biker+ I moved the pipe. I leaned on it. It moved.
cobb= Tank, that was steel.
biker= I leaned on it gently.
dev+ The creek is back! I am putting that in the patch notes!
#22
cobb= I shook out the cloak Sora lent me. Something fell out that was not a dove.
?sora A MegaLeaf napkin, folded into a bird, from inside Sora's sleeve.
#23
cobb= The seed came up. First one of Gran's in fifty years.
gran+ Well, do not stand there. It is a salad, not a museum.
cobb= Tomorrow the table is watching. I slept last night. Four hours. I thought you should know.
#24
cobb+ This is it. I sit, you cook, and I decide. No fake coat this time.
dev- He has a CLIPBOARD. Nobody told me there was a clipboard.
#win
cobb+ I am wide awake. Everyone in here is. That is all a salad ever had to do.
gran+ That is my chair he voted from. I would like that written down.
cobb= You have my vote. And I still have a seat, so thank you for that too.
#lose
cobb= That bowl could have put a bee to sleep.
dev= I kept a save from day 17. He will not remember the clipboard.
cobb= Remember what?
#accused
cobb= The parking ticket. Yes. That was me.
cobb= They had the creek. The beds were dying. I sold them a salad recipe for the water. One salad. I told myself it was only leaves.
gran= You could have rung me.
cobb= You would have thrown a fork.
legion= THE WESTERN SEAT IS EMPTY. IT IS NOT EMPTY FOR LONG.
cobb+ Take it. I vouched for you, remember? I was right about one thing. I am going to go and lie down.
#path1
dev+ You have a chair! With a letter on it! I should change the letter. I do not have a letter tool.
gran= Third owner of that chair. The first two of us cried on day one, dear. In the kale.
#path3
blaine+ Congratulations on the promotion! The creek is still for sale. Everything is for sale. I am, technically.
dev- Do not look at the creek! LOOK AT THE BOWL!
#path5
ranger+ Turns out it is illegal to own a creek. I looked it up. Then I wrote the longest ticket of my life.
#path7
* A postcard comes. It is a picture of a bed. On the back: "Eleven hours. C."
dev= He is sending us sleep reviews.
#path9
painter+ Forty-one. This one has you in it.
dev= She drew my hands. All the fingers. I need a minute.
#path12
cobb+ I was passing. It is four hundred miles.
gran+ He can have the job by the door. He is good at standing still.
cobb= One salad, please. I would like to wake up properly this time.
`,
  },
  marisol: {
    name: 'Marisol Vega', place: 'The Station', bowl: 'Burrito bowl', does: 'It keeps you moving.', how: 'The line never stops. Throw the food into the bowls as they pass.', col: '#8e3b34', pal: '#c65a2e',
    items: {
      rice: { name: 'Rice', day: 1, price: 1.5 }, beans: { name: 'Beans', day: 1, price: 1.5 }, salsa: { name: 'Salsa', day: 1, price: 1.5 }, cheese: { name: 'Cheese', day: 1, price: 1.5 },
      corn: { name: 'Corn', day: 3, price: 1.5, note: 'New on the line: corn. It rolls. I spent a day on the rolling, and nobody will ever see it.' }, chicken: { name: 'Chicken', day: 5, price: 3, note: 'New on the line: chicken. Somebody else grills it here. I may cry.' },
      jalapeno: { name: 'Jalapeño', day: 9, price: 1.5, note: 'New on the line: jalapeño. I tried one. I can hear colors.' }, avocado: { name: 'Avocado', day: 13, price: 3, note: 'New on the line: avocado. We meet again.' },
      sourcream: { name: 'Sour cream', day: 17, price: 1.5, note: 'New on the line: sour cream. The fire department of toppings.' }, hotsauce: { name: 'Hot sauce', day: 20, price: 1.5, note: 'New on the line: hot sauce. The bottle has no label. It has a warning.' },
    },
    folk: ['mail', 'fixer', 'nurse2', 'abuelo', 'suit', 'teen', 'gym', 'influ'],
    riddles: [['A wedding, and then the music.', { rice: 1, beans: 1 }], ['What the mouse wanted, on what the bride got thrown at her.', { cheese: 1, rice: 1 }], ['Something with ears, and something that dances.', { corn: 1, salsa: 1 }], ['It crossed the road, and it met a mouse.', { chicken: 1, cheese: 1 }], ['Start a small green fire, then put it out.', { jalapeno: 1, sourcream: 1 }], ['Guacamole, before anyone mashed it, and the red dip.', { avocado: 1, salsa: 1 }]],
    twists: { 6: ['whistle', 'Express lunch', 'When the whistle blows, the whole line speeds up for a few seconds.'], 10: ['minds', 'Second thoughts', 'Nearly everyone changes their mind halfway. Watch the bubbles.'], 14: ['back', 'Wrong platform', 'The line runs the other way today. The person on the left leaves first.'], 18: ['quiet', 'Mumblers', 'Each order fades after a few seconds. Remember it.'], 21: ['whistle', 'Express lunch', 'When the whistle blows, everyone speeds up.'], 23: ['minds', 'Second thoughts', 'Nearly everyone changes their mind halfway.'] },
    ups: [['belt', 'tray2', 'Smoother line', 'The line moves 7% slower', [40, 110, 220], ['Slower! She let us make it SLOWER! I saw her eye twitch.', 'I oiled the line. It was a number. I made the number smaller.', 'It glides now. Like a swan with beans on it.']], ['gap', 'coin', 'Queue ropes', 'More space between customers', [80, 210], ['I drew a rope. People respect the rope.', 'Two ropes. We are basically an airport.']]],
    tips: ['Press a tray and flick it at a bowl. Or just tap: it goes straight up.', 'Aim ahead of the bowl. I missed one and hit a wall. The wall enjoyed it.', 'She timed my blink. It was late.', 'I have never seen anyone walk this fast indoors.', 'The clock here is a real clock. I am scared of it.'],
    host: { good: ['On time. All of them. I will allow one smile. There it was.', 'Lunch arrived. That is the highest thing I say.'], ok: ['We ran two minutes behind. I felt each one.', 'Good hands. Now let them talk to your eyes.'], bad: ['We do not say the word "late" in here. We both know I am thinking it.', 'Tomorrow there is another 12:05. There always is.'] },
    story: `
#1
marisol+ You are here at 11:58. Good. Lunch is at 12:04. It has been at 12:04 for nineteen years.
marisol= A burrito bowl keeps you moving. So we move. The line does not stop. Not for you, not for me, not for soup.
dev- Did she say the line NEVER stops? When do I go to the bathroom?
#2
marisol= This was a train station. I ran it. Then the trains stopped, and I did not.
dev= So everybody just kept coming?
marisol+ They were used to being on time.
#3
mail+ Rice, beans, sorting office, home, dinner, bed. I have a system.
marisol+ Ines, you are my favorite customer. Keep walking.
#4
marisol= Somebody left this on the counter. It is not the lost property I like.
?marisol A one-way ticket to the city where MegaLeaf has its head office. In Marisol's own punch pattern.
#5
fixer= I fix the clock on Mondays. It is never broken. She likes to be sure.
dev= What if it did stop?
fixer= We do not say that in here.
#6
marisol+ Today we run an express. When you hear the whistle, do not think. Thinking is a delay.
dev- She has a WHISTLE. Of course she has a whistle.
#7
abuelo+ I am waiting for the 12:05.
dev= Sir, there are no trains. There have been no trains for...
abuelo+ Then it is very late. I will have a bowl while I wait.
#8
nurse2= I have six minutes. Somebody at the hospital asked who caters for MegaLeaf now. I said I did not know they were allowed to eat.
?sora A magician did three shows at MegaLeaf's head office. The poster has Sora's hat on it.
#9
dev= Marisol, when do YOU eat?
marisol= After the line.
dev= You said the line does not stop.
marisol= Yes.
#10
marisol- They change their minds! In MY station! There was a time when a man said "beans" and died saying "beans"!
dev+ Today they say "actually" a lot. I counted.
#11
abuelo= Nineteen years ago I put someone on the 12:05. She said she would come back on it.
abuelo+ So I come for lunch. The food is very good. It is a good place to wait.
#12
marisol= Cobb sent me tomatoes with a note. The note was for somebody else.
?cobb A note in Cobb's writing: "Same price as last time. Leave the water on."
#13
fixer- There is a sign on the front door. A big one. Teal.
marisol= I have seen it. Wash your hands.
* The sign says: "COMING SOON. MegaLeaf Express. No waiting. No windows."
#14
marisol= The front door is blocked, so today we walk in through the back. The line runs the other way. Lunch does not care about left and right.
dev- I built this ONE way, Marisol!
#15
nurse2+ She sat down once. In March. I saw it. It was to tie a shoe.
marisol- It was a fast shoe.
#16
mail= I carry the letters. I do not read them. This one was very see-through.
?luo Luo Min gets a letter from MegaLeaf on the first of every month. It always has a window in it. Like a paycheck.
#17
dev= If they take the station, where does everybody go?
marisol= Somewhere slower.
marisol= Nobody asks who eats alone at a restaurant. In a line, you are never alone. You are between two people.
#18
marisol= Everyone lost their voice at the football. They will say it once. Listen once.
#19
fixer= I found the old departure board in the basement. It still works. It wants to announce something.
marisol= Put it back.
fixer+ I hung it up.
#20
abuelo= A lady gave me her handkerchief when I was sad. It had a phone number on it. Very odd.
?dot Dot's handkerchief. The number in the corner goes to MegaLeaf's front desk.
#21
marisol+ Express again. I have asked the whole town to come for lunch. If they are going to close me, they can do it in front of a full house.
#22
marisol= My guest list for tomorrow. Someone has already filled it in. Beautifully.
?layla Layla put a seat for Blaine on the list. "Aisle, near the exit, he worries."
#23
mail+ Nine hundred signatures. I delivered them all to myself, so it would count as mail.
fixer+ They took the sign down. They did not say sorry. They said "revised".
marisol= Good. Twelve-oh-four. Everybody up.
#24
marisol= Today I stand at the end of the line. Every bowl passes me. Some will pass.
dev= Was that a joke?
marisol= It was on time.
#win
marisol= Stop the line.
* Nobody moves. Nobody knows how.
abuelo+ Here, señora. This seat is warm. I have been keeping it for nineteen years.
marisol+ It is good. It is really good. Why did nobody tell me? You have my vote. Four minutes, everyone. Then we walk.
#lose
marisol= Eleven bowls were late. I will not say which. You will hear them in your sleep.
dev= I put us back to day 17. Technically, we are now early.
marisol+ Early I can work with.
#accused
marisol= The one-way ticket. I bought it. I used it.
marisol= They said: give us the bowl, and you keep the station. I gave them the timetable of a burrito bowl. What goes in, and when. It took me four minutes. It was the only thing I ever did too fast.
abuelo= You did it so that we would have somewhere to wait.
marisol= That is what I told the mirror. The mirror was not on time either.
legion= THE LINE HAS LOST ITS CONDUCTOR. TAKE THE WHISTLE.
marisol+ It is heavier than it looks. Do not blow it because you are nervous. Blow it because it is 12:04.
#path1
dev+ You have the whistle! Do the whistle! Do NOT do the whistle near me.
abuelo+ New conductor. Same bowl, please. Any news of the 12:05?
#path3
blaine+ So sorry about the sign. We are pivoting. We are putting the Express in a van. Vans are just trains with doubts.
#path5
fixer= The board lit up by itself last night. It said: "12:05. DELAYED."
dev- It is not plugged in. I checked. I checked in the CODE.
#path7
mail+ Card for you. No stamp. She must have handed it to a train.
* It says: "I sat by a window for six hours. Nobody timed it. M."
#path9
nurse2+ We put up a chair at the end of the line. People take turns. It is called the Marisol.
#path12
* At 12:05, there is a whistle. It is not yours.
abuelo= That is a train.
dev- I did NOT draw a train!
marisol+ One minute late. I drove it myself. Somebody on board has been asking for you, Don Chuy.
abuelo+ I told you. I told all of you. It was only very late.
`,
  },
  dot: {
    name: 'Dot Kowalski', place: "Dot's Diner", bowl: 'Soup', does: 'It makes you feel better.', how: 'Stir in circles, shake the salt, pour from the ladle.', col: '#6a5a8c', pal: '#77b8c9',
    items: {
      tomatosoup: { name: 'Tomato', day: 1, price: 5, soup: '#d9432c' }, noodlesoup: { name: 'Chicken noodle', day: 1, price: 5.5, soup: '#edc45c' }, crackers: { name: 'Crackers', day: 1, price: 1 }, crouton: { name: 'Croutons', day: 1, price: 1 },
      cream: { name: 'Cream', day: 3, price: 1, note: 'New topping: cream. It makes a little spiral. The spiral took me all of Sunday.' }, chowder: { name: 'Corn chowder', day: 5, price: 6.5, soup: '#f4dc8e', note: 'New pot: corn chowder. That is three things to stir and I have two hands. I drew them.' },
      cilantro: { name: 'Herbs', day: 7, price: 1, note: 'New topping: herbs. Proof that a plant was involved.' }, blackbean: { name: 'Black bean', day: 9, price: 6.5, soup: '#4d343c', note: 'New pot: black bean. It sticks if you look away. Do not look away.' },
      lemon: { name: 'Lemon', day: 12, price: 1, note: 'New topping: lemon. For soups that need to sit up straight.' }, mushsoup: { name: 'Mushroom', day: 15, price: 7, soup: '#b3936c', note: 'New pot: mushroom. It smells like a forest being nice to you.' },
      chili: { name: 'Chili', day: 17, price: 1, note: 'New topping: chili. For customers who want to feel something. Anything.' }, oldpot: { name: 'The 1961 pot', day: 20, price: 10, soup: '#7a5a3a', note: 'The pot from 1961. She handed me the ladle. I am holding it with both hands and I am not blinking.' },
    },
    folk: ['nurse', 'cabbie', 'plow', 'sleepless', 'gran', 'punk', 'teen', 'suit'],
    riddles: [['Something red, and something to break in it.', { tomatosoup: 1, crackers: 1 }], ['What your mother made when you had a cold. Stale bread on top.', { noodlesoup: 1, crouton: 1 }], ['A bowl of sunshine. Put a cloud in it.', { chowder: 1, cream: 1 }], ['Red, with a white spiral.', { tomatosoup: 1, cream: 1 }], ['Midnight, and something sour.', { blackbean: 1, lemon: 1 }], ['A walk in the woods. Leave some green on the path.', { mushsoup: 1, cilantro: 1 }], ['Chicken and string. Make it dangerous.', { noodlesoup: 1, chili: 1 }]],
    twists: { 6: ['rush', 'Snow day', 'Everyone comes in at once to get warm.'], 10: ['salt', 'Loose lid', 'The salt lid broke. One shake counts as three.'], 14: ['dark', 'Blackout', 'No lights, and no labels on the pots. Go by the color.'], 18: ['hot', 'Stuck burners', 'The burners are stuck on high. Pots stick twice as fast. Stir.'], 21: ['rush', 'Snow day', 'Everyone comes in at once to get warm.'], 23: ['dark', 'Blackout', 'No labels on the pots. Go by the color.'] },
    ups: [['pots', 'pot', 'Heavy pots', 'Soup sticks 15% slower', [40, 110, 220], ['Heavier pots. I made the outline thicker. That is what weight is.', 'These pots could stop a bus.', 'This one is load-bearing. Do not move it.']], ['deep', 'piece_oldpot', 'Bigger pots', '+3 bowls in every pot', [70, 190], ['Bigger pots! More soup! I am starting to enjoy soup!', 'You could bathe in that. Please do not.']]],
    tips: ['Drag the ladle into a pot, then hold it over the bowl to pour.', 'Drag in circles on a pot to stir it. Shake the salt. Tip the stock.', 'A pot that never runs dry gets better every day. I wish I did.', 'She whispered something. I said yes. I think I bought a hat.', 'Everybody looks nicer over steam. It is a cheap effect, and it works.'],
    host: { good: ['(You lean in.) "They left lighter than they came. Did you see?"', '(You lean in.) "The pots like you, honey."'], ok: ['(You lean in.) "Nobody left cold. That counts."', '(You lean in.) "Stir first. Worry second."'], bad: ['(You lean in.) "It is only soup. There is more tomorrow."', '(You lean in.) "I burned a pot in 1968. I still send it a card."'] },
    story: `
#1
dot+ (You lean in.) "Hello, honey. You look tired. Everybody does. That is what the soup is for."
dev= What did she say?
dot= (You lean in further.) "Six burners. Stir them, salt them, thin them. Keep them going and they will keep you going."
#2
cabbie= Forty years I drive a cab. You know what people want at 3 a.m.? They want somebody to ask how they are. And soup.
dot+ (You lean in.) "How are you, Sal?"
cabbie+ Better.
#3
dev= Why does she talk so quietly?
nurse= Nobody knows. But nobody argues in here either. You cannot argue with someone you have to lean toward.
#4
dot= (You lean in.) "Could you post these for me, honey? Do not mind the names."
?dot Six cards, addressed to MegaLeaf's head office. "Thinking of you. Dot." Something is folded inside.
#5
plow+ Road is clear to the bridge. I did it twice, because I wanted soup twice.
dev= Moose, you plowed our front door SHUT.
plow+ So nobody would get cold!
#6
dot+ (You lean in.) "Snow. They will all come at once, stamping their feet. I love that sound."
#7
sleepless= I have not slept since the clocks changed. I come here and listen to the pots.
dot= (You lean in.) "They say the same thing over and over, Edith. That is why it works."
#8
nurse= Someone left this in booth three. I looked for a name. I found one. I did not like it.
?marisol A MegaLeaf name badge, brand new. "Hello, my name is MARISOL."
#9
dev= What is in the back pot? The one with the lid?
dot= (You lean in.) "1961."
dev= That is a year.
dot+ (You lean in.) "It is a flavor, too."
#10
cabbie- Who broke the salt? I just wanted a LITTLE salt!
dot= (You lean in.) "Half a shake, honey. Like you are telling it a secret."
#11
nurse+ When my dad was sick, she sent a jar to the hospital every night. She never said a word about it. I mean, she may have. I did not hear.
#12
dot= (You lean in.) "My friend Sora did a trick here once. A coin came out of the soup. So did this."
?sora A MegaLeaf gift card. It says: "To S., for the disappearing act."
#13
sleepless= There is an old poster behind the pie case. "DOT KOWALSKI, THE VOICE OF THE HARBOR HAWKS."
dev= The hockey team? She was the ANNOUNCER?
cabbie+ They could hear her in Canada. The game was in Canada, but still.
#14
* The lights go out along the whole street. The pots keep bubbling. They do not need to see.
dot= (You do not have to lean in. It is that quiet.) "Go by the color, honey."
#15
dev= Did you lose your voice?
dot= (You lean in.) "I used it up. I shouted at everyone for twenty years. Then one day somebody was crying, and shouting was all I had."
dot= (You lean in.) "So I made soup, and I waited."
#16
plow= Pulled a fancy car out of the ditch. Man said he was late for the weather lady. Gave me his card.
?luo Blaine's card. On the back: "Lunch w/ Luo Min, bring the contract."
#17
nurse- A man in a teal scarf came in and asked what was in the 1961 pot. He had a tiny spoon. And a tiny BAG.
dot= (You lean in.) "I gave him tomato."
#18
dev- The burners are stuck on high! I did not touch them! I touched them a little!
dot= (You lean in.) "Then keep stirring, and keep humming."
#19
* You come in, and the back burner is cold. The 1961 pot has gone out. The lid is on the floor.
dev- Somebody turned it off. Sixty years, and somebody just turned it OFF.
dot= (She says something. Nobody can hear it.)
#20
cabbie+ I had a jar at home. From the winter my wife was sick. I never opened it. Here.
nurse+ I had one in the hospital freezer.
plow+ I had nine.
dot+ (You lean in.) "I never knew what was in it. Everyone who felt bad put something in. That is the recipe."
?layla The jars came with name cards on them. One card says: "Reserved for MegaLeaf. Do not seat near Dot. L."
#21
sleepless+ I slept! Four whole hours! I came to tell the pots!
#22
dot= (You lean in.) "Cobb came for lunch. He never comes for lunch. He sat facing the door."
?cobb Cobb's receipt. On the back, in pencil: "Dot's pot: ask what they would pay."
#23
nurse= The table is coming tomorrow, and so is a blizzard. And the lights are going again.
dot+ (You lean in.) "Good. People are nicest in the dark."
#24
dot= (You lean in.) "I will be in the booth, honey. Just make them feel better. It will be fine."
dev- I leaned in so far that I hit my head on the counter. I heard ALL of that.
#win
* The whole diner is quiet. Dot stands up on a chair. She breathes in.
dot+ LAAAADIES AND GENTLEMEN! IN THE APRON! FROM ACROSS THE STREET FROM NOWHERE! {P}!
* Three windows crack. In Canada, somebody looks up.
dot+ (You lean in, from habit.) "That was my vote, honey."
#lose
dot= (You lean in.) "It was a bit thin. So was I, at your age."
dev= Back to day 17. The pots do not know. Do not tell the pots.
#accused
dot= (You lean in.) "The cards. Yes. That was me."
dot= (You lean in.) "That boy in the teal suit came in once. He looked so sad. I wrote him recipes, so he would have something hot. He kept writing back. I thought we were friends."
dev- She sold out the Legion by being NICE?
legion= SPEAK UP.
dot= I AM SORRY!
* The table slides back four feet.
legion= THE SOUP SEAT IS OPEN. ALSO, OUR EARS HURT.
dot+ (You lean in.) "Stir first, honey. Worry second. Feed my pot."
#path1
dev+ Your own diner! It never closes! Oh no. It never CLOSES.
cabbie= New boss? You have to ask how I am. It is the rule.
#path3
blaine= I used to get cards here. They stopped. I am not asking. I am just standing in the snow.
dev= Do NOT give him soup. Okay. Give him a small one.
#path5
nurse+ People have started talking quietly in here, all on their own. It is contagious. I wrote it down as a symptom.
#path7
* A radio plays behind the counter. A hockey game. You do not need the radio. You can hear her through the window.
#path9
plow+ I added something to the 1961 pot. Because I was sad on Tuesday. Is that right? Is that how it works?
dev= That is how it works, Moose.
#path12
dot+ (You lean in.) "I came for the soup, honey. I was not feeling well."
sleepless= What is wrong?
dot+ (You lean in.) "Nothing, now. How are YOU?"
`,
  },
  layla: {
    name: 'Layla Haddad', place: 'The Courtyard', bowl: 'Mezze bowl', does: 'It brings a table together.', how: 'Load the big bowl and spin it. Stop it where everyone is happy.', col: '#a9803a', pal: '#7a3f8c',
    items: {
      hummus: { name: 'Hummus', day: 1, price: 2 }, pita: { name: 'Pita', day: 1, price: 1.5 }, olives: { name: 'Olives', day: 1, price: 1.5 }, falafel: { name: 'Falafel', day: 1, price: 2.5 }, tabbouleh: { name: 'Tabbouleh', day: 1, price: 2 },
      baba: { name: 'Baba ghanoush', day: 3, price: 2, note: 'New dish: baba ghanoush. An eggplant that has been through something.' }, almonds: { name: 'Almonds', day: 5, price: 2, note: 'New dish: almonds. For people who like to be busy while they listen.' }, beetdip: { name: 'Beet dip', day: 9, price: 2.5, note: 'New dish: beet dip. It is that pink on its own. I checked.' },
      dolma: { name: 'Stuffed leaves', day: 13, price: 2.5, note: 'New dish: stuffed leaves. A gift, wrapped by someone patient.' }, halloumi: { name: 'Halloumi', day: 17, price: 3, note: 'New dish: halloumi. The cheese that squeaks. I recorded the squeak. I was told no.' }, dates: { name: 'Dates', day: 20, price: 2, note: 'New dish: dates. The only ones I get.' },
    },
    folk: ['groom', 'florist', 'uncle', 'violin', 'gran', 'influ', 'beard', 'farmer', 'suit', 'kid'],
    riddles: [['Chickpeas, twice: one smooth, one fried.', { hummus: 1, falafel: 1 }], ['A pocket, and something smoky to put in it.', { pita: 1, baba: 1 }], ['Something for a martini, and something with a shell.', { olives: 1, almonds: 1 }], ['Two things wrapped up: one in bread, one in a leaf.', { pita: 1, dolma: 1 }], ['The pink one, and the squeaky one.', { beetdip: 1, halloumi: 1 }], ['Two things that grew on trees. One salty, one sweet.', { olives: 1, dates: 1 }]],
    twists: { 6: ['spin', 'The turning table', 'The bowl creeps round by itself. The guests do not.'], 10: ['feud', 'Two enemies', 'Both families are here. Everybody needs PITA before anything else.'], 14: ['moods', 'Changing hearts', 'Guests change their minds partway through. Keep reading.'], 18: ['spin', 'The turning table', 'The bowl creeps round by itself.'], 21: ['feud', 'Two enemies', 'Not speaking again. PITA first, for everybody.'], 23: ['crowd', 'The whole family', 'Every seat is taken, all night.'] },
    ups: [['band', 'note', 'Live music', 'Tables wait 12% longer', [40, 110, 220], ['A violin! I can only afford one violin.', 'The violin now has feelings.', 'There is a drum. I am the drum.']], ['cards', 'piece_pita', 'Name cards', 'Bigger tips when guests eat at the same time', [70, 190], ['Little cards with little names. My handwriting is a font.', 'Now they have gold edges. The gold is yellow.']]],
    tips: ['Tap a dish to put it at your side. Then spin the bowl to somebody.', 'Stop the bowl where two people are happy at once. That is the good money.', 'If a face goes red, they have waited too long. Same.', 'She sat me next to a plant. We are getting on well.', 'I spun it for fun. I was asked to stop. Politely, by eleven people.'],
    host: { good: ['Did you hear that? Nobody is talking about the food. They are talking to each other.', 'Two cousins hugged. I had them down as "never".'], ok: ['A good evening. One small silence, by the fountain.', 'They were polite. We can do better than polite.'], bad: ['Somebody threw an olive. It happens. Usually it is an uncle.', 'Every table teaches you something. That one taught me a new word.'] },
    story: `
#1
layla+ Welcome. I planned four thousand weddings. Two of them ended early. Both times it was the seating.
layla= A mezze bowl brings a table together. One bowl, many hands. Everybody must reach what they love, and nobody should have to look at what they hate.
dev+ It is a puzzle! She has a PUZZLE kitchen! I have always wanted a puzzle kitchen!
#2
layla= You see the two at the back? They have not spoken since a chess game.
dev= What do you do with them?
layla+ I put the good olives in the middle.
#3
uncle+ I am Uncle Fadi! Whose uncle? It has never come up!
layla= He came with a wedding in 2009. Nobody claimed him.
#4
florist= These came to the shop to be sent out. I do not usually read the cards.
?layla White roses for MegaLeaf's board of directors. "So good to have you at the table. Layla."
#5
groom= I am getting married here. In eighteen days. My mother and her mother have met. Once.
layla= How bad?
groom= There was a judge there. He left.
#6
layla= Today the bowl turns by itself. I had it built for a family that would not pass things.
dev- It MOVES? While I am looking at it?
#7
violin= She asks me to play when a table goes quiet. There are two kinds of quiet. She can always tell which.
#8
violin= I played at a big teal party last month. The magician was good. But that is not who I noticed.
?cobb Cobb was at the MegaLeaf party, in the fake coat. He was carrying a box of lettuce IN.
#9
dev= Who is the hardest table you ever had?
layla= Six people. One round table. I have tried it nine hundred times.
dev= That is the Legion.
layla= That is the Legion.
#10
groom- My mother and her mother are both here. At the same time. At the same TABLE.
layla= Then we use bread. Nobody can shout with a mouth full of bread.
#11
florist+ She did my parents' wedding. They fought about the flowers for a year. She sat them down next to a bee.
dev= Next to a bee?
florist+ You hold very still next to a bee. You listen.
#12
uncle= The soup lady hugged me and slipped a paper into my pocket. I think it was the wrong pocket.
?dot A thank-you letter from MegaLeaf's test kitchen, to Dot. "The barley idea was genius."
#13
layla= My first plan for the Legion's table. Look. Salad by the window. Soup by the door, she likes to slip out. Rice and ramen apart. And still they leave early.
dev= There are only five names on this.
layla= What? No. Pass me the olives.
#14
layla= People change their hearts halfway through dinner. It is not rude. It is the point of dinner.
#15
groom+ They laughed! Both of them! At ME, but they laughed!
layla+ That is how it starts. You will be laughed at for forty years. It is wonderful.
#16
violin= The conductor lady counted the bars while I played. Then she took a call, and I counted what she said.
?marisol Marisol, on the phone: "Forty thousand bowls by Friday? I can do Thursday."
#17
dev= Did you ever get married?
layla= I was always working on Saturdays.
#18
layla= The turning bowl again. And I have put your Dev at a table.
dev+ I am a GUEST? What do I do with my hands?
#19
uncle= I will tell you a secret. I am nobody's uncle. I got the wrong hall. She saw me standing there, and she put out a chair.
#20
florist= A man bought every teal ribbon in the shop. He said the weather lady told him it was going to be "a big week for teal".
?luo Luo Min told Blaine which day to launch. She told the Legion the day after.
#21
groom- It is in two days, and they are not speaking again! It is about NAPKINS!
layla= Bread. Quickly.
#22
layla= I had this folded in my book for years. I never knew what to do with it. Now it is yours.
?sora A photo from the night the old ramen master vanished. Sora is on stage. In the front row, Blaine is clapping.
#23
* The courtyard is full. Two mothers are holding the same napkin and crying into it.
groom+ They picked the SONG together! I do not even like the song!
layla+ Go and dance, Karim. I will watch from here. I always watch from here.
#24
layla= Tonight I test you. The table is mine, and the guests are difficult. I chose them all myself. I have a gift.
dev= She looks so happy when she says "difficult".
#win
dev= Layla. The plan for the Legion's table. There were only ever five names on it.
layla= Yes, I... oh.
layla= Nine hundred times. I never gave myself a chair.
uncle+ I saved you one. It is between me and the olives.
layla+ You have my vote. Now come and sit. Everybody sit.
#lose
layla= Someone left in tears, and it was the caterer. That is you.
dev= Day 17 again. I moved us back while they were all crying.
#accused
layla= The roses, the party, the aisle seat. I will not insult you. I planned it all.
layla= I thought: if I can sit MegaLeaf and the Legion at one table, with one bowl, I will have fixed everything. So I shared your recipes, as a starter. They ate them. Then they left before the main course.
uncle- They did not even say thank you?
layla= They sent a survey.
legion= THE MEZZE SEAT IS EMPTY. PLEASE DO NOT REARRANGE US.
layla+ Take my place. And I mean a real one. Write your own name on the plan first. I learned that far too late.
#path1
dev+ It is your courtyard now! I put your name on the plan. I put mine next to it. In pencil.
uncle+ I am still here! Nobody has claimed me!
#path3
blaine= We filled in her survey ourselves. It said: "Did you feel welcome?" I wrote "yes" four thousand times. What does that mean?
#path5
violin+ I have started playing during the good kind of quiet. Nobody told me I could. Nobody told me I could not.
#path7
* An invitation comes. "To whoever is running my table: table for one, please. I would like to see how it feels. L."
#path9
groom+ Two mothers, one apartment. They live together now. WE had to move.
#path12
layla+ I ate alone for a week. It was very quiet. I did not care for it.
dev= There is a free chair. It has been there the whole time. I drew it with a cushion.
layla+ Is there anyone here I would hate to sit next to?
uncle+ ME! SIT DOWN!
`,
  },
  luo: {
    name: 'Luo Min', place: 'Channel 9', bowl: 'Rice bowl', does: 'It gets you through the day.', how: 'Hold the wok over the fire. Flick it up, and catch it all.', col: '#3f7a5a', pal: '#f2b632',
    items: { // heat is how much fire it needs on each side, 1 to 3
      garlic: { name: 'Garlic', day: 1, price: 1, heat: 1 }, egg: { name: 'Egg', day: 1, price: 2, heat: 2 }, rice: { name: 'Rice', day: 1, price: 2, heat: 3 }, scallion: { name: 'Scallions', day: 1, price: 1, heat: 1 },
      shrimp: { name: 'Shrimp', day: 3, price: 4, heat: 3, note: 'New: shrimp. They need a lot of fire. They curl up when they are done, like me.' }, bokchoy: { name: 'Greens', day: 5, price: 2, heat: 2, note: 'New: greens. Two flames. They know what they did.' },
      ginger: { name: 'Ginger', day: 9, price: 1, heat: 1, note: 'New: ginger. One flame, done in a blink. It looks like a foot, and it tastes like good advice.' }, mushroom: { name: 'Mushrooms', day: 12, price: 2.5, heat: 2, note: 'New: mushrooms. Two flames. They squeak. That one was free.' },
      tofu: { name: 'Tofu', day: 15, price: 2.5, heat: 2, note: 'New: tofu. Two flames. It is a cube! My best shape!' }, pepper: { name: 'Bell pepper', day: 17, price: 2, heat: 2, note: 'New: bell pepper. Two flames. It is a fruit that owns a suit.' }, chili: { name: 'Chili', day: 20, price: 1, heat: 1, note: 'New: chili. One flame. Do not touch your eyes. I touched my eyes.' },
    },
    folk: ['camera', 'courier', 'brolly', 'runner', 'teen', 'suit', 'gym', 'punk'],
    riddles: [['Breakfast, on last night\'s leftovers.', { egg: 1, rice: 1 }], ['Two that smell. One comes in cloves, one is long and green.', { garlic: 1, scallion: 1 }], ['A swim, and then a wedding.', { shrimp: 1, rice: 1 }], ['The foot and the comma.', { ginger: 1, shrimp: 1 }], ['A brick, under a small umbrella.', { tofu: 1, mushroom: 1 }], ['Two peppers. One sweet, one that hates me.', { pepper: 1, chili: 1 }]],
    twists: { 6: ['wind', 'Forecast: no wind', 'So it is windy. Gusts push whatever is in the air. Move the wok.'], 10: ['rain', 'Forecast: dry', 'So it is raining in. The fire is weaker. Hold the wok lower.'], 14: ['fog', 'Forecast: clear', 'So it is fog. It drifts over the orders. Read them while you can.'], 18: ['heat', 'Forecast: cool', 'So it is a heat wave. Everything burns much faster. Keep tossing.'], 21: ['wind', 'Forecast: still', 'So, gusts. They push whatever is in the air. Move the wok.'], 23: ['fog', 'Forecast: perfectly clear', 'So, fog. It drifts over the orders.'] },
    ups: [['iron', 'wok_side', 'Seasoned wok', 'Food burns 15% slower', [40, 110, 220], ['It is black now. It was grey. That is called history.', 'Nothing sticks to it. Not even my criticism.', 'This wok has seen more than I have.']], ['burner', 'flame', 'Bigger burner', 'Everything cooks 10% faster', [70, 190], ['More fire. I asked if we should. You had already paid.', 'I can see this one from the code.']]],
    tips: ['Hold the wok low over the fire to cook. Flick it up to toss.', 'Both sides need the fire. That is what the toss is for.', 'If you toss it, please also catch it. I mop here.', 'She says there is a zero percent chance of fire. I am holding a bucket.', 'We are live on air. I do not have a good side. I have one side.'],
    host: { good: ['That was the right heat, all day. I would not change a single degree.', 'They came in grey and left with color in them. Good.'], ok: ['You were one second late, eleven times. The wok told me.', 'Listen to it. It goes quiet just before it burns.'], bad: ['Tomorrow will be clear and easy. Oh. Sorry. That means it will not.', 'You were afraid of the fire. It can tell. So could I.'] },
    story: `
#1
luo+ Good morning! I am Luo Min, Channel 9 weather. Today will be dry! That is not true, by the way. It never is.
luo= But I am never wrong about heat. A rice bowl gets you through the day, and it is all flame. The right one, at the right second.
dev= Her weather map is on the wall behind me. It is snowing on it. It is July on it.
#2
camera= Eleven years on camera two. She has never been right. Not once. It is actually very hard to do that.
luo+ Thank you, Qiang!
camera= You would think, by accident.
#3
courier+ I ride by her forecast. She says sun, I take the coat. I have never been wet.
#4
camera= The control room records everything. I should not have this tape. You should not either.
?luo Luo Min, off air, reading the Legion's fried rice recipe out loud. The red light is on.
#5
brolly+ I sell umbrellas. When she says "clear skies", I open early. She has put three children through college.
dev= Does she know?
brolly= I send her a fruit basket. I tell her it is from the sky.
#6
luo+ No wind today!
dev- HOLD ON TO SOMETHING!
#7
runner+ Marathon in sixteen days! I run on rice! I also run on roads!
luo= Eat before, not after. After is just regret.
#8
courier= I had a parcel for the lady with the bowl of olives. The label came off. So did the lid. I closed it again.
?layla A box from MegaLeaf to Layla. Two hundred tiny flags that say "MEZZE by MEGA".
#9
luo= I had a dream forecast. It never happens. A great leaf comes down and covers a table with six chairs.
dev= That is a very specific cloud.
luo= I told the Legion. They all looked out of the window and said, "So it will be fine, then."
#10
luo+ It will be bone dry in the studio today!
camera= I have already put a tarp on the camera.
#11
dev= Does it not bother you? Being wrong every day?
luo= People laugh, and then they go to work in a better mood. It is a kind of weather.
luo= But I would like it to rain when I say rain. Once.
#12
brolly= I sold an umbrella to a man who paid for it with a train ticket. Look at the punch marks.
?marisol A return ticket to MegaLeaf's head office. The marks match Marisol's punch.
#13
luo- I said it on air last night. "There is a storm coming for the Legion." The station got two hundred calls. They all wanted to know if they could plan a picnic.
#14
luo+ Beautifully clear today. You will see for miles!
dev- I cannot see my own hands! They are RIGHT HERE!
#15
runner= Do you ever just look at the map? Like, really look at it? The sea is on the wrong side.
luo= It is a map. It is where the sea lives.
#16
camera= There is a magic show on before us. Something got left on the desk.
?sora Sora's cue cards. Card four says: "Pick a recipe, any recipe." Card five has a MegaLeaf logo.
#17
runner= Four days to go! No, six! I ran past a calendar!
luo= Slow down. High flame is for seconds. You cannot live there.
#18
luo+ A cool day, with a gentle breeze.
brolly+ I brought ice. I also sell ice now.
#19
dev= Luo Min. Get down from the desk. Look at the map from here.
* The map of the country is on the wall. The map of the country is upside down.
camera= ...Eleven YEARS.
luo= I was right. I was right every day. For somewhere else.
#20
courier= Letter for the soup lady, care of the studio. It rattled.
?dot A sample jar with MegaLeaf's label: "Grandma-Style Broth." The handwriting on the lid is Dot's.
#21
luo= I turned the map the right way up. It says no wind today.
dev= So there is no wind?
luo= I do not know. It is my first time.
* A chair blows past.
luo- It is a LEARNING PROCESS!
#22
brolly= I have a customer at the greenhouse. He pays in lettuce. This was in the lettuce.
?cobb A bank slip in Cobb's name. From MegaLeaf. For "consulting (leaf)".
#23
runner+ I finished! I came last! There was fog, and I ran an extra nine miles!
luo+ You got through the day.
luo= Tomorrow I test you. My forecast is that you will be terrible. I looked at it both ways up. I honestly do not know.
#24
luo+ We are live in five, four, three. Cook. The whole country is watching, the right way up.
dev- The whole COUNTRY? I thought it was a small channel!
#win
luo+ And now the weather. Tomorrow, it will rain at nine in the morning.
* At nine in the morning, it rains.
brolly- I did not open early! I was not READY!
luo+ I was right! You have my vote! I am going to go and stand in it!
#lose
luo= You let it burn while you were looking at the order. Look at the fire.
dev= Day 17 again. She did predict this. She predicted the opposite, which counts.
#accused
luo= The tape is real. I read them on air. All of the recipes.
luo= At eleven at night, after the weather. Nobody has listened to me for eleven years. I thought I could say anything. I just wanted to say something true out loud.
camera= One person was watching. In a teal suit.
luo= I did say there was a storm coming. I did not know I was the cloud.
legion= THE RICE SEAT IS OPEN. TAKE AN UMBRELLA.
luo+ Never leave it on high. Not the wok, and not yourself. And turn the map around, please.
#path1
camera= Three, two. You are the weather now as well. Nobody told you? You are the weather now as well.
dev+ Say it will be sunny! Say it with confidence!
#path3
blaine= Our market research is one woman on television, and she has stopped talking. What will the weather be? What will ANYONE want?
#path5
brolly= I have started selling hats. They are for sun AND rain. I no longer sleep well, but I am an honest man.
#path7
* A postcard. A blue sky, a beach, a woman under an enormous umbrella. "It is raining here. I KNEW it. L.M."
#path9
runner+ I have a new race. It is short. It is from here to that chair. I am going to enjoy it.
#path12
luo+ I came as a guest. My forecast for today is: rice.
camera= Chance of rice?
luo+ One hundred percent.
dev+ She finally got one! Get it on tape!
`,
  },
  sora: {
    name: 'Sora Mori', place: 'The Little Theater', bowl: 'Ramen', does: 'It surprises you.', how: 'Juggle the whole bowl, then slam the lid as it lands.', col: '#8c4a6b', pal: '#5a4a9a',
    items: { // cook is seconds in the air; a broth is poured at once
      noodles: { name: 'Noodles', day: 1, price: 3, cook: 4 }, pork: { name: 'Pork', day: 1, price: 4, cook: 5.5 }, egg: { name: 'Egg', day: 1, price: 2, cook: 6.5 }, bokchoy: { name: 'Greens', day: 1, price: 1.5, cook: 2.5 }, soy: { name: 'Soy broth', day: 1, price: 2, broth: '#7a431f' }, salt: { name: 'Salt broth', day: 1, price: 2, broth: '#f0dc98' },
      corn: { name: 'Corn', day: 3, price: 1.5, cook: 3, note: 'New: corn. Three seconds. It is always early to parties.' }, nori: { name: 'Seaweed', day: 5, price: 1.5, cook: 2, note: 'New: seaweed. Two seconds. Blink and it is a carpet.' }, miso: { name: 'Miso broth', day: 7, price: 2.5, broth: '#d0903c', note: 'New broth: miso. It looks different every time you stir it. So do I.' },
      fishcake: { name: 'Fish cake', day: 9, price: 2, cook: 3.5, note: 'New: fish cake. Three and a half seconds. It has a pink swirl, and I did not even draw that wrong.' }, bamboo: { name: 'Bamboo', day: 13, price: 2, cook: 5, note: 'New: bamboo. Five seconds. It is a fence you can eat.' }, shrimp: { name: 'Shrimp', day: 16, price: 4, cook: 4.5, note: 'New: shrimp. Four and a half seconds. Not four. I have notes about four.' }, mushroom: { name: 'Mushrooms', day: 20, price: 2, cook: 6, note: 'New: mushrooms. Six seconds. They like it up there.' },
    },
    folk: ['usher', 'tickets', 'rival', 'critic', 'kid', 'punk', 'influ', 'gran'],
    riddles: [['The sea, with string in it.', { salt: 1, noodles: 1 }], ['The dark one, with the pig and the sun.', { soy: 1, pork: 1, egg: 1 }], ['The pale one, with something leafy. My doctor is in the next seat.', { salt: 1, bokchoy: 1 }], ['The cloudy one, and what sushi wears.', { miso: 1, nori: 1 }], ['The dark one, with a pink swirl and something long.', { soy: 1, fishcake: 1, noodles: 1 }], ['The cloudy one. Feed a panda.', { miso: 1, bamboo: 1 }]],
    twists: { 6: ['cold', 'Cold stage', 'Everything hangs in the air longer. The numbers on the labels are right.'], 10: ['vanish', 'It was right here', 'Now and then, something vanishes in mid-air. Throw it again.'], 14: ['blind', 'No numbers', 'The numbers are hidden. You have been learning them for two weeks.'], 18: ['grand', 'Gala night', 'The lid must be quicker, but every tip is doubled.'], 21: ['vanish', 'It was right here', 'Now and then, something vanishes in mid-air.'], 23: ['blind', 'No numbers', 'The numbers are hidden again.'] },
    ups: [['lid', 'lid', 'Heavier lid', 'More time to slam the lid', [40, 110, 220], ['It is a lid. I gave it a shine. People clap for the shine.', 'The lid now weighs more than me.', 'You could hide a car under there.']], ['drum', 'note', 'Drum roll', 'Bigger tips for a slam on the beat', [70, 190], ['Drrrrrrr. That is me. I am doing it with my mouth.', 'I bought a drum. My mouth was tired.']]],
    tips: ['Pour a broth. Then tap food into the air, slowest first.', 'When it all glows green over the bowl, slam the lid.', 'Slam it on the beat and they pay for the show too.', 'I checked behind the curtain. There is another curtain.', 'Sora pulled a coin out of my ear. It was my coin.'],
    host: { good: ['Did you hear the gasp? I live in that gasp. The rent is low.', 'It all landed at once. Even I looked for the wires.'], ok: ['Good timing. One noodle got its cue wrong. We will talk to it.', 'They smiled. Next time, make them drop the spoon.'], bad: ['A trick that fails is only a story with a longer ending.', 'You looked at your hands. Never look at your hands.'] },
    story: `
#1
* The stage is dark. A lid rises. There is a bowl of ramen on it, and then there is a person holding it.
sora+ Good evening! I am Sora. Ramen surprises you. It is ten things that were never in the same room, and then, all at once, they are.
sora= Noodles, pork, egg, greens. All different speeds. The trick is that they land together.
dev+ I was looking RIGHT at the lid!
#2
usher= Row A gets splashed. Row B gets jealous. That is all the training there is.
dev= And who had this seat before you, Sora?
sora= Ah. Watch the coin.
dev= ...What coin?
#3
tickets+ I sell the tickets. I have worked here for thirty years. I still do not know where the back door is. It moves.
#4
usher- I found this in the trapdoor. We are not supposed to talk about the trapdoor.
?sora A check from MegaLeaf, made out to "Sora Mori, for one (1) disappearance."
#5
rival+ I am The Adequate Dai! I do card tricks across the road. You may have seen one!
sora+ Dai is my greatest rival.
rival+ That is the kindest thing anyone has ever called me!
#6
sora= Cold tonight. The burners are sulking. A cold stage only makes them lean in.
#7
critic= Ito. I write reviews. Seat F6. I have been here every night for eight years, and I have never once been surprised.
sora= And yet you keep coming.
critic= I keep checking.
#8
tickets= Someone paid for a whole row in cash, and left a map in the envelope. I kept it. I like maps.
?luo A weather map with Luo Min's notes on it. Every MegaLeaf store is marked with a little sun.
#9
dev= I looked it up. The last ramen master was called Ren the Great. Ren walked into a box on this stage, eight years ago. Sora opened the box. It was empty.
sora= It was a very good trick.
dev= Ren never came BACK, Sora.
sora= I said it was very good.
#10
usher- Things keep vanishing off the burners! Not the trapdoor! I sat on it!
sora+ Do not chase it. Smile, and start again.
#11
rival= I practice every night. I am still adequate. How does Sora do it?
dev= I watched for a week. I think it is just counting.
rival= ...COUNTING?
#12
tickets= A man in a hat like a barn left his coat here. It was full of seeds. And this.
?cobb A MegaLeaf visitor's pass. "COBB. Friend of the company." It has been used eleven times.
#13
critic= The noodles last night were four seconds over.
sora= Three.
critic= Four. I counted.
dev= Who counts NOODLES from row F?
#14
sora= No numbers tonight. You know them by now. You only think you do not.
#15
dev= I went into the box. For science.
dev= There is a note scratched inside, very small. It says: "Tell them it was a good trick."
sora= Then that is what I tell them.
#16
usher= Fan mail. It was for the conductor lady, but it came here. It has a stage door stamp on it.
?marisol A MegaLeaf contract, unsigned, sent to Marisol. "Lunch, everywhere, at 12:04."
#17
sora= They were tired. That is all. You sit in that chair for thirty years, and nobody ever lets you just eat your dinner.
dev= So you made them disappear.
sora= They asked me nicely.
#18
rival+ Gala night! I bought a ticket! I am going to sit in the front and be BLOWN AWAY!
#19
tickets= F6 is a funny seat. You cannot see the stage well from there. But you can see the kitchen perfectly.
#20
sora= The wedding lady did my seating chart. She never charged me. I always wondered.
?layla Layla's bill, marked "paid in full by ML". That is MegaLeaf's stamp.
#21
usher- Vanishing AGAIN? I am bolting that box down!
rival+ It was me! I did one! I made an egg disappear! I ate it, but STILL!
#22
critic= Your friend with the soup. She sat next to me on Tuesday. She was crying, and taking notes.
?dot A page from Dot's notebook. "Sora's broth, last step." Under it: "Tell Blaine. He will like this."
#23
dev= Seat F6. Every night. Knows the noodles to the second. It is ITO, is it not? Ito is REN.
sora= You must never ask a magician that.
sora+ But it is a very good question.
#24
sora+ Tonight, you have the stage. I will be in the audience. I have never seen it from there.
dev- There is a CRITIC in row F, and I know who it IS!
#win
* The lid goes up. The whole theater breathes in at once.
critic+ Oh!
* In row F, somebody is crying into a napkin. The pen is on the floor.
critic+ Eight years. I was surprised. I had forgotten what it was like. It was like dinner.
sora+ You have my vote. And now, if you will all look at my left hand...
* Sora is gone. So is your hat. You were not wearing a hat.
#lose
sora= A lovely show. The egg came on in act two and the noodles in act four.
dev= Look at the coin. Look at it. And we are back on day 17.
#accused
sora= Bravo. No, truly. You watched the other hand.
sora= Making a person vanish costs money. A new name. A small flat. A seat in row F. MegaLeaf paid for it, and they wanted a recipe a year. I thought that was a fair price for one quiet life.
critic= You never told me what it cost.
sora= A magician does not.
legion= THE RAMEN SEAT IS EMPTY. CHECK UNDER IT.
sora+ Take the lid. Count under your breath, and never look at your hands. And now, for my last trick...
* The smoke clears. There is nobody there. This time you can hear someone going down the stairs, whistling.
#path1
dev+ Your name is on the poster! I ran out of room, so it is mostly your name's first half!
usher+ Row A is full. They brought towels.
#path3
blaine- We have the recipes! We have ALL of them! We put everything in at the same time and it comes out as... a WARM. How do YOU do it?
dev+ He does not know about COUNTING.
#path5
critic= I gave last night four stars. I have never given four. I had to look up how to draw it.
#path7
* You open the box to dust it. There is a bowl in it, still hot. A card says: "One second too long. But only one. S."
#path9
rival+ I counted! For a whole week! And the card was the RIGHT CARD! I am changing my name! I am The Quite Good Dai!
#path12
critic+ My real name is Ren. I would like a job. Part-time. With evenings off.
* The lid on the counter lifts by itself. There is a hat under it. There is a hand under the hat.
sora+ Is this seat taken?
dev- I was looking RIGHT AT IT!
`,
  },
};

// hello, happy, meh, mad: the regulars
const FOLK2 = {
  hiker: ['Eleven miles so far.|I am only halfway to lunch.', 'I could climb that.|My boots feel lighter!', 'It will get me to the next hill.', 'I have eaten better bark.'], biker: ['Hey, little buddy.|Something gentle.', 'Beautiful. I need a minute.|That was soft. Like me.', 'It is okay. I am okay.', 'That hurt my feelings.'], painter: ['Make it a good red.|I eat with my eyes first.', 'The composition!|I will hang this up. Then eat it.', 'The colors are arguing.', 'I would paint over that.'], ranger: ['Afternoon. Everything legal?|Just passing. Officially.', 'That is within regulations. Wonderful.|I am going to log this as "good".', 'I will let you off with a warning.', 'I could write you up for that.'],
  mail: ['Special delivery: me.|Four minutes behind!', 'Signed, sealed, eaten.|First class!', 'Second class. Still arrives.', 'Return to sender.'], fixer: ['Something is always loose.|I brought my own spoon. I fixed it.', 'Built right!|Nothing rattles. Perfect.', 'I can hear a squeak in it.', 'I can fix this. I should not have to.'], nurse2: ['Quick, I am on a break.|Two minutes. Go.', 'Stable. Very stable.|That bowl has a pulse!', 'It will live.', 'Call it. 12:09.'], abuelo: ['No hurry. I am waiting for someone.|Is that clock right?', 'Worth the wait.|She would like this one.', 'I have waited for worse.', 'Even I would not wait for this.'],
  nurse: ['Night shift. Be kind.|My feet have their own feet.', 'I can feel my hands again.|That is medicine.', 'Better than the machine.', 'I am going to lie down on the floor.'], cabbie: ['You will not believe my last fare.|Meter is running. Kidding.', 'That took me home.|Keep the change. All of it.', 'It is a detour, but fine.', 'I have been taken for a ride.'], plow: ['It is COLD!|I did your street!', 'WARM!|I am going to plow you a heart shape!', 'It is warm. That is most of it.', 'Now I am cold AND sad.'], sleepless: ['Is it late, or early?|You are up too.', 'I could nearly nod off.|Oh, that is a pillow.', 'It is something to do.', 'Now I will be up all night. Again.'],
  groom: ['Is my tie straight? Be honest.|I am very calm.', 'I feel ready. I feel READY.|Can you cater my entire life?', 'My mother would say "hm".', 'This is an omen.'], florist: ['Careful, thorns.|I brought you a daisy.', 'You arranged that!|It is in full bloom.', 'It needs a bit more green.', 'It wilted. I wilted.'], uncle: ['THERE is my favorite!|Do not get up! I will come to you!', 'I am telling EVERYBODY!|Come here, let me pinch your cheek!', 'I have had better! At your cousin\'s!', 'I am not angry. I am LOUD.'], violin: ['Quietly, please.|In a minor key today.', 'That had a second movement.|Bravo. Softly.', 'A little flat.', 'You came in on the wrong bar.'],
  camera: ['Do not look at the lens.|We are live. Act hungry.', 'That is the shot.|Cut! Perfect!', 'We can fix it in the edit.', 'Go to commercial. GO TO COMMERCIAL.'], courier: ['The bike is still running.|Sign here. And here. Rice, please.', 'Delivered!|That is five stars and a wave.', 'It arrived. I will say that.', 'Wrong address. Wrong bowl.'], brolly: ['What did she say today? Sunny? Excellent.|Umbrella? No? You will see.', 'Every cloud!|I would open an umbrella indoors for that.', 'A light drizzle of a meal.', 'A washout.'], runner: ['Cannot stop! Stopping!|Carbs! CARBS!', 'NEW PERSONAL BEST!|I can feel my knees! In a good way!', 'I have hit the wall. It is this.', 'I am going to walk home. WALK.'],
  usher: ['Ticket, please. Sorry. Habit.|Mind the trapdoor.', 'Standing ovation. I am standing anyway.|I need a towel. In a good way!', 'Polite applause.', 'I would like to be reseated.'], tickets: ['One, please. How funny, saying it.|Is there a back way in?', 'Sold out! In my heart!|Worth the full price.', 'A fair matinee.', 'No refunds, I suppose.'], rival: ['It is I! Dai! You remember!|Pick a card. Later. When I find them.', 'More than adequate!|I did NOT see the wires!', 'Adequate. That is MY word.', 'I could do that. That is not a compliment.'], critic: ['Seat F6. As always.|I have already written the first line.', 'Hm. HM.|I dropped my pen. On purpose.', 'Two stars. One is for the bowl.', 'I have written "no". I underlined it.'],
};
for (const k in FOLK2) { const [hello, happy, meh, mad] = FOLK2[k].map(s => s.split('|')); FOLK2[k] = { hello, happy, meh, mad }; }

// What every kitchen sells as well
const UPS2 = [['bench', 'rabbit_ok', 'Comfy benches', 'Customers wait 12% longer', [40, 110, 220], ['I brought our benches. I carried them. On my back. In a cutscene we cut.', 'These have cushions. The cushions have cushions.', 'People are napping. That is a review.']], ['menu', 'coin', 'Fancy menu', 'All prices up 12%', [60, 160, 300], ['We are allowed to raise prices? In someone ELSE\'S kitchen?', 'I translated the menu into "expensive".', 'It has a ribbon now. It is a load-bearing ribbon.']]];
const DEV2 = { night: ['Another day. I drew the moon while you were busy.', 'I counted the money. Then I counted it again, slower, for fun.', 'We are doing it, {P}. We are cooking on the ROAD.', 'I have a list of bugs from today. You are on it twice.', 'Go to bed. I will stand here. It is what I do when you are not looking.'], tap: ['Somebody is tapping a foot. It sounds the same in every country.'] };

const TABLE = `
#open
* It is dawn. A round table, six hoods and one lamp. One of the chairs has a cushion now.
legion= THE SALAD MAKER RETURNS. WITH LUGGAGE.
cobb= You can take the hoods off. We only do that part for the first visit.
dot+ (You lean in.) "They itch, honey."
dev- So who died? Why is everybody whispering? Why is SHE whispering more than usual?
marisol= At 9:15 this morning, MegaLeaf put six new bowls on its menu. Ours. All six. To the gram.
luo= I did predict this. I said it would never happen.
layla= Somebody at this table gave them our recipes. We have been very polite about it. It is dreadful.
sora= We cannot look for the traitor ourselves. We would each only find the other five.
cobb= So it has to be somebody from outside. Somebody who will be standing in our kitchens anyway.
legion= WORK FOR EACH OF US. TWENTY-FOUR DAYS. WIN SIX VOTES. THEN NAME THE ONE WHO SOLD US.
legion= THE TRAITOR LEAVES THE TABLE. YOU TAKE THE CHAIR.
dev- Six kitchens, twenty-four days each. I am going to need so many TREES.
dev+ Okay. Okay! You pick who we go to first. I will pack the crayons.
#council
* Six votes. Six chairs. One lamp, and somebody has moved it closer.
legion= THE SALAD MAKER HAS EATEN WITH ALL OF US. THE SALAD MAKER MAY SPEAK.
dev= I wrote everything down. I have six clues about every single one of them. EVERY one. That is not how clues are supposed to work.
layla= Then you will have to decide what you believe.
marisol= Take your time. That is a sentence I have never said before.
dev= Whoever you name goes, and you get that chair and that kitchen. So pick with your head. Or with your stomach. It is that kind of game.
`;

// ==== What people order =============================================================================
// They say it plainly, or as a riddle. A riddle is either one of a kitchen's own (riddles, above) or one clue
// for each thing in the bowl. Two clues a food; each one can only mean one thing in the kitchen it is used in.
const CLUES = {
  lettuce: ['The leaf everybody starts with.', 'Green, crisp, and mostly there to hold things.'], radish: ['Small and red, and it bites back.', 'Pink outside, white inside, rude all over.'], tomato: ['A fruit that tells people it is a vegetable.', 'Round and red. It bleeds on your shirt.'],
  cucumber: ['Cool, green, and usually on somebody\'s eyes.', 'A pickle, before anything happened to it.'], carrot: ['What the snowman smells with.', 'Orange, and good for the eyes.'], beet: ['It turns everything purple. Everything.', 'Dark and round, and it ruins sleeves.'],
  kale: ['The curly leaf with a gym membership.', 'The leaf you have to massage.'], onion: ['The one that makes you cry.', 'Purple rings. Nobody kisses you after.'], strawberry: ['A sweet one that wears its seeds outside.', 'It belongs in jam, and it knows it.'],
  rice: ['Tiny, white, and there are thousands.', 'They throw it at weddings.'], beans: ['The musical fruit.', 'Small and dark, and good for your heart.'], salsa: ['A red dance that comes with chips.', 'Tomatoes, after a fight with a knife.'], cheese: ['What the mouse came for.', 'Milk that grew up and got interesting.'],
  corn: ['It has ears, but it cannot hear you.', 'Little yellow teeth, off the cob.'], chicken: ['It crossed the road.', 'It clucked.'], jalapeno: ['Little green rings that fight back.', 'It is green, and it is still on fire.'], avocado: ['Ripe for eleven minutes.', 'Green butter with a big stone in it.'],
  sourcream: ['The white cloud that puts out fires.', 'Milk, but it is upset about something.'], hotsauce: ['The bottle with a warning on it.', 'One red drop. Then call somebody.'],
  tomatosoup: ['The red soup.', 'The soup grilled cheese is in love with.'], noodlesoup: ['The soup your mother made when you were sick.', 'A soup with a bird and some string in it.'], crackers: ['Something flat and salty to break.', 'What the parrot wants.'], crouton: ['Stale bread, but on purpose.', 'Little toasted cubes.'],
  cream: ['A white spiral on top.', 'A cloud, poured on.'], chowder: ['The yellow soup. It used to have ears.', 'The thick, sunny soup.'], cilantro: ['Something green, chopped small.', 'A bit of garden on top.'], blackbean: ['The soup that looks like midnight.', 'The darkest soup you have.'],
  lemon: ['Something sour enough to make me wink.', 'When life gives you these.'], mushsoup: ['The soup that tastes like a forest.', 'The soup with little umbrellas in it.'], chili: ['Small, red, and very angry.', 'Do not rub your eyes after.'], oldpot: ['The soup that is older than me.', 'Whatever has been cooking since 1961.'],
  hummus: ['Chickpeas, after a long talk.', 'Beige. Everybody dips there first.'], pita: ['A bread with a pocket.', 'What you scoop the rest with.'], olives: ['They come with a stone, and martinis want them.', 'Small and salty, from a very old tree.'], falafel: ['A crunchy brown ball. Green inside.', 'Chickpeas that went to the fryer.'],
  tabbouleh: ['The salad that is nearly all parsley.', 'Chopped so small, it hides in your teeth.'], baba: ['An eggplant that got smoky and lay down.', 'The smoky dip.'], almonds: ['A nut shaped like an eye.', 'The crunchy ones that also make milk.'], beetdip: ['The pink one.', 'The dip that matches a flamingo.'],
  dolma: ['A small present, wrapped in a leaf.', 'Rice in a sleeping bag.'], halloumi: ['The cheese that squeaks.', 'The cheese you can grill, and it stays calm.'], dates: ['Sweet and wrinkled, from a palm tree.', 'I never get one on a Friday. I want some now.'],
  garlic: ['It keeps the vampires away.', 'It comes in cloves, and it follows you home.'], egg: ['It came before the chicken. Or after.', 'There is a small sun inside.'], scallion: ['A thin green onion with good manners.', 'Long green straws, cut small.'], shrimp: ['Pink, and curled up like a comma.', 'It used to swim. Backwards.'],
  bokchoy: ['The leafy one. Doctor\'s orders.', 'What every mother tells you to eat.'], ginger: ['A root that looks like a foot.', 'Good for a sore throat, and it bites.'], mushroom: ['The fungi at the party.', 'A little umbrella from the woods.'], tofu: ['A white cube that agrees with everybody.', 'Beans, pressed into a brick.'],
  pepper: ['It has a bell, and it never rings.', 'Big, sweet and hollow. Not the spicy one.'], noodles: ['Long, and you slurp them.', 'Longer than anything else in the bowl.'], pork: ['The pig, sliced.', 'It went to market. It did not go home.'], soy: ['The dark broth.', 'A broth the color of a piano.'],
  salt: ['The clear, pale broth.', 'A broth like the sea, but polite.'], nori: ['A black sheet from the ocean.', 'What sushi wears.'], miso: ['The cloudy broth.', 'A broth that never sits still.'], fishcake: ['White, with a pink swirl.', 'It is not a cake. It swam.'], bamboo: ['A panda would fight you for it.', 'A fence, but tender.'],
};
const WANTS_CHANGED = ['Actually...', 'Wait, no.', 'Hold on...'];
const SOUPS = { tomatosoup: 'tomato soup', noodlesoup: 'chicken noodle soup', blackbean: 'black bean soup', mushsoup: 'mushroom soup', oldpot: 'soup from the 1961 pot' }; // how people say them

// ==== Morning cards: pick one of three ==============================================================
// keep: it stays for this whole kitchen, and can stack. The rest last a day
const CARDS = {
  blink: { name: 'Blink and miss it', what: 'Orders fade after 3 seconds.', pay: 'Tips x2' }, allin: { name: 'All or nothing', what: 'Only perfect bowls pay.', pay: 'Pay x2' }, big: { name: 'Big appetites', what: 'Every bowl needs one more thing in it.', pay: 'Pay +60%' }, candle: { name: 'Candlelight', what: 'You only see near your hand.', pay: 'Tips x2' },
  fever: { name: 'Hot streak', what: 'Every day starts with 3 in a row already.', pay: 'Just today' }, moon: { name: 'Full moon', what: 'Everybody wants the same ingredient today.', pay: 'Pay -10%' }, crowd: { name: 'Free balloons', what: 'A full house all day, and nobody waits long.', pay: 'Pay +50%' }, nap: { name: 'Slow Sunday', what: 'Everybody waits much longer.', pay: 'Tips halved' }, gossip: { name: 'Dev the gossip', what: 'Everybody who walks in tells Dev their favorite.', pay: 'Just today' }, dare: { name: "Dev's dare", what: 'Get 8 perfect in a row today.', pay: '+$80 if you do' },
  second: { keep: true, name: 'Second chance', what: 'One mistake a day does not end your streak.', pay: 'Keep it' }, jar: { keep: true, name: 'Bigger jar', what: 'All tips are 20% bigger.', pay: 'Keep it' }, chair: { keep: true, name: 'Kind faces', what: 'Everybody waits 12% longer.', pay: 'Keep it' }, early: { keep: true, name: 'Early bird', what: 'Start every day with your big move ready.', pay: 'Keep it' }, notes: { keep: true, name: 'Little black book', what: 'Learn two favorites every morning.', pay: 'Keep it' }, spark: { keep: true, name: 'Short fuse', what: 'Your big move needs one fewer perfect bowl.', pay: 'Keep it' },
};
const MOVES = { cobb: ['Sunburst', 'Everything ripens at once'], marisol: ['Hold the doors', 'The line stops for 7 seconds'], dot: ['Whisper', 'Every pot is perfect, everybody calms down'], layla: ['Everybody dance', 'Every guest gets what they came for'], luo: ['Dragon fire', 'Everything cooks at once, and nothing burns'], sora: ['Freeze!', 'The next lid catches everything in the air'] };
const CHEER = { 3: 'Three in a row!', 5: 'On fire!', 8: 'They are CHANTING!', 12: 'Unreal!', 16: 'Dev is crying!' };
const DEV3 = { streak: ['Three in a row! I did not program that. That is you.', 'Do not look at the streak. Do not think about the streak.', 'The lights do that now. I was saving the lights for this.'], ready: ['The big button! It is READY! Press it!', 'You earned the big move. I spent a week on the big move.'], broke: ['And the streak is gone. It is fine. I am fine.', 'The lights went out. We do not talk about it.', 'New streak. Starting... now.'], last: ['LAST CALL! Double tips! Go, go, go!'], love: ['You remembered! They noticed!', 'I wrote that down. Heart, underlined twice.'] };
