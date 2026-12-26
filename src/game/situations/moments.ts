import { arc, type Row } from "./build";
import type { Arc } from "./types";

type When = (local: Date) => boolean;
type Args = [title: string, setup: string, shot: string, choices: Row[], alone: string];

/** Which situations are tied to a moment. A table of its own, because an Arc has to survive being sent as JSON. */
export const WHEN = new Map<string, When>();

const on = (id: string, when: When, ...[title, setup, shot, choices, alone]: Args): Arc => {
  WHEN.set(`w-${id}`, when);
  return arc(`w-${id}`, title, setup, shot, choices, alone);
};
const two = (id: string, ...[title, setup, shot, choices, alone]: Args): Arc => arc(`p-${id}`, title, setup, shot, choices, alone, { duo: true });

const hours = (from: number, to: number): When => (d) => d.getHours() >= from && d.getHours() < to;
const date = (month: number, from: number, to = from): When => (d) => d.getMonth() + 1 === month && d.getDate() >= from && d.getDate() <= to;
const months = (...list: number[]): When => (d) => list.includes(d.getMonth() + 1);
/** The nth weekday of a month: Thanksgiving is the fourth Thursday of November. */
const nth = (month: number, weekday: number, n: number): When => (d) => d.getMonth() + 1 === month && d.getDay() === weekday && Math.ceil(d.getDate() / 7) === n;

/** Only happen at the right moment, by the player's own clock and calendar. */
const TIMED: Arc[] = [
  // By the hour
  on("3am", hours(2, 5), "3 AM", "It's the middle of the night. {name} is in the kitchen with the lights off, eating shredded cheese out of the bag. They've seen you. They haven't stopped.", "lit by an open refrigerator holding a bag of shredded cheese", [
    ["Say nothing", "bond", "You held out a hand. They poured some in. It won't be mentioned at breakfast.", "pouring shredded cheese into an outstretched hand in the dark"],
    ["Turn on the light", "sore", "\"You've made it real,\" said {name}.", "squinting under a bright kitchen light with a bag of cheese"],
    ["Ask what's wrong", "calm", "\"Nothing,\" they said. \"This is the good part.\"", "leaning on a dark counter, completely content"],
  ], "In the morning there was no cheese and no {name}. They were behind the couch. They'd heard a bird and panicked."),
  on("dawn", hours(5, 7), "Up with the sun", "{name} is up at dawn, on purpose. They've had a glass of water and looked at the horizon. They're unbearable.", "in a doorway at sunrise with a glass of water, looking superior", [
    ["Congratulate them", "proud", "\"It's just when I'm at my best,\" said {name}. They were asleep in a chair by eight.", "asleep upright in a chair in bright morning light"],
    ["Go back to bed", "sore", "They stood in your doorway and breathed through their nose, so you'd know it was going well.", "standing in a bedroom doorway inhaling deeply"],
    ["Join them", "calm", "You watched it come up. \"I did that,\" said {name}.", "watching a sunrise with a proprietary expression"],
  ], "{name} told four people what time they got up. One of them was a baker. He just looked at them."),
  on("noon", hours(12, 13), "High noon", "It's noon. {name} and the mail carrier are standing at opposite ends of the path. Neither one's moved. There's a package.", "facing a mail carrier down a front path at midday", [
    ["\"Sign for it\"", "proud", "{name} drew first. It was a very fast pen. She tipped her cap and walked off into the light.", "drawing a pen from their hip like a gunslinger"],
    ["\"Wave\"", "bond", "She waved back. She's been carrying that package for a week. She'd wanted the walk to mean something.", "exchanging a small wave with a mail carrier"],
    ["Hide", "joy", "A curtain moved across the street. Somewhere, a shutter closed. The package is a spatula.", "peeking over a windowsill at a tense front path"],
  ], "She left it with a neighbor. That's the coldest thing you can do to a person."),
  on("slump", hours(15, 17), "The slump", "It's the middle of the afternoon. {name} has stopped, halfway through a sock.", "sitting on a bed's edge holding one sock, staring into space", [
    ["Finish the sock", "bond", "You pulled it up for them. \"Thank you,\" they said, from very far away.", "having a sock pulled up while staring at a wall"],
    ["Bring a snack", "fed", "{name} looked at it, and slowly, like a lighthouse, came back on.", "coming back to life while holding a cracker"],
    ["Stare too", "calm", "You sat down next to them. It's a good wall. It's five o'clock now.", "two people on a bed staring at the same wall"],
  ], "The other sock went on around dinner. {name} says you can't force it."),
  on("golden", hours(17, 19), "Good light", "The light's good. {name} has noticed. They've been standing by the window for twenty minutes, in case.", "posed by a window in warm evening light, pretending not to pose", [
    ["Take a photo", "proud", "\"Oh, were you there?\" said {name}. They'd been holding the same grape since you came in.", "feigning surprise while holding a single grape in golden light"],
    ["Stand in it too", "bond", "You both looked wonderful. There was nobody to tell. You told each other.", "glowing in golden light beside a friend"],
    ["Close the curtain", "sore", "{name} aged in front of you.", "in sudden shadow looking betrayed"],
  ], "The light moved. {name} moved with it. They're in next door's garden now."),
  on("midnight", hours(0, 2), "One more", "It's after midnight. {name} said \"one more episode\" four episodes ago. The TV has asked if they're still there. They're thinking about it.", "on a couch in TV light staring at a prompt on the screen", [
    ["Press yes", "tired", "\"We're here,\" said {name}, to the television, quite tenderly.", "speaking softly to a glowing television"],
    ["Press no", "calm", "The screen went dark. You could both see yourselves in it. You pressed yes.", "looking at their own reflection in a black TV screen"],
    ["Let it wait", "joy", "It waited. After a while it asked again, a bit quieter.", "in a staring contest with a television"],
  ], "{name} dreamed the ending. It was better. They're furious about the real one."),

  // By the day
  on("monday", (d) => d.getDay() === 1, "Monday", "It's Monday. {name} has called in sick. They don't have a job.", "in bed on the phone, coughing unconvincingly", [
    ["Play along", "bond", "You took the call. You told them to rest up. They asked if there'd be a card.", "on the phone in bed looking hopeful"],
    ["Point it out", "sore", "\"Then who's been approving my days off?\" said {name}.", "sitting bolt upright in bed holding a phone"],
    ["Ask who they called", "joy", "It was a dentist in another town. She says take all the time you need.", "on the phone in bed, deeply reassured"],
  ], "They were better by Tuesday. They brought cake for the team. It's you."),
  on("friday", (d) => d.getDay() === 5 && d.getHours() >= 16, "Friday night", "It's Friday night, and {name} is going out. They've got the jacket on. They've sat down for one second, to put on a shoe.", "on a couch in a going-out jacket holding one shoe", [
    ["Say it's time to go", "tired", "\"I'm just gathering,\" said {name}, lying down.", "lying on a couch in a jacket with one shoe on"],
    ["Bring a blanket", "calm", "They were out in a minute. In the jacket. It was, in its way, a big night.", "asleep on a couch in a sharp jacket under a blanket"],
    ["Put on music", "joy", "They danced for one song, sitting down, with the shoe.", "dancing while seated, waving a shoe"],
  ], "{name} told people they'd been out. That's true. They took the trash. In the jacket."),
  on("sunday", (d) => d.getDay() === 0 && d.getHours() >= 17, "Sunday evening", "It's Sunday evening. {name} has remembered something they were supposed to do on Friday. They won't say what. They've gone quite white.", "frozen mid-chew at a dinner table", [
    ["Ask", "sore", "\"It's probably fine,\" said {name}, in the voice of a person whose house is on wheels and moving.", "smiling with terror at a dinner table"],
    ["Help them do it", "bond", "It took four minutes. They'd spent two days not doing it. They've asked you never to tell them that.", "finishing a tiny task at a desk with overwhelming relief"],
    ["Pretend it's Saturday", "joy", "You both went with it. It was the best Saturday either of you has had. It was dark by six.", "having a defiantly cheerful picnic on a living room floor at night"],
  ], "On Monday it turned out to have been for next Friday. {name} is going to enjoy forgetting it properly."),
  on("first", (d) => d.getDate() === 1, "A new month", "It's the first of the month. {name} is a new person. There's a chart. It's got colors.", "presenting a colorful chart taped to a refrigerator", [
    ["Read the chart", "proud", "It says WAKE, WATER, RUN, PIANO. There's no piano. \"That's for week two,\" said {name}.", "pointing at a colorful chart with a ruler"],
    ["Give it a week", "sore", "They looked at you like you'd stepped on something small. You've been added to the chart. You're red.", "coloring a square red on a chart while glaring"],
    ["Tick something", "joy", "You ticked CHART. It's the only one that's been done. It felt incredible.", "ticking a box on a chart with great satisfaction"],
  ], "By dinner {name} was the old person again. The chart's still up. It says hello to them, in a way."),
  on("lastday", (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getDate() === 1, "The last day", "It's the last day of the month. {name} has a free trial that ends at midnight. They can't remember what it's for.", "surrounded by sticky notes staring at a clock", [
    ["Cancel everything", "mess", "The lights are off. You've also left a book club and, you think, a town.", "in a dark room holding a phone"],
    ["Use it while they can", "joy", "It's a mattress. It's been here a month. {name} has been calling it \"the big cushion.\"", "bouncing on a mattress with sudden understanding"],
    ["Let it renew", "calm", "At midnight a man came to the door and said \"thank you.\" Nobody asked. It's another year.", "at a front door at midnight shaking a stranger's hand"],
  ], "It was a trial of the reminder app. It didn't remind them. It had ended."),
  on("friday13", (d) => d.getDay() === 5 && d.getDate() === 13, "Friday the 13th", "It's Friday the 13th. {name} isn't superstitious. They've just decided to spend it in the bath, in a helmet.", "sitting in an empty bathtub wearing a bike helmet", [
    ["Get in", "bond", "It's a snug bath. You've got a colander. A black cat came by, looked at the two of you, and crossed the road to be safe.", "in a bathtub beside someone wearing a colander"],
    ["Tempt fate", "proud", "You walked under a ladder. You found five dollars. {name} watched through the window with their mouth open.", "watching in horror through a window from a bathtub"],
    ["Bring lunch", "fed", "{name} looked at the salt for a long time and then at you. They've had it plain.", "eating lunch in a bathtub, eyeing a salt shaker"],
  ], "Nothing happened all day. {name} slipped on the bath mat at one minute past midnight. It was Saturday. They're blaming Saturday."),

  // By the calendar
  on("limbo", date(12, 26, 30), "What day is it", "It's that week. {name} doesn't know what day it is. They've asked you. Neither of you knows. There's a cheese on the table that wasn't there before.", "in pajamas at a table regarding a large cheese", [
    ["Look it up", "sore", "The phone said a day. You both looked at it. \"That can't be right,\" said {name}, and you put it in a drawer.", "putting a phone away in a drawer"],
    ["Eat the cheese", "fed", "It was breakfast, or it was the other one. The cheese hasn't gotten any smaller. You've stopped asking.", "eating cheese in pajamas in timeless gray light"],
    ["Go outside", "calm", "A neighbor was out there in a robe. \"Is it still going?\" he said. You told him you thought so. He nodded and went back in.", "exchanging nods with a neighbor in a bathrobe on a gray street"],
  ], "{name} went to bed at four in the afternoon and woke up at four. Nobody can say which."),
  on("nye", date(12, 31), "The countdown", "It's New Year's Eve. {name} has started the countdown. It's early, but they don't want to rush it. They're on eleven thousand.", "in a party hat counting solemnly beside a clock", [
    ["Count along", "tired", "You lost your place at eight thousand and something. {name} stopped, closed their eyes, and went back to the beginning, for you.", "patiently restarting a count beside a tired friend"],
    ["Make a resolution", "proud", "{name} has one. It's \"more.\" They won't say of what. They said it to a window.", "making a vow to a dark window in a party hat"],
    ["Set off the popper", "mess", "There's a streamer on the light, on the lamp, and in the soup. {name} says that's it now, that's the year. It's twenty past seven.", "covered in party streamers over a bowl of soup"],
  ], "They got to one at half past two in the morning. They cheered. A long way off, a dog cheered back."),
  on("nyd", date(1, 1, 3), "New year, new them", "{name} wrote last year on something, by mistake. Now they've got to live in it. They've asked you to go on without them.", "staring at a wrongly dated form, pen in hand", [
    ["Cross it out", "bond", "You did it together, gently. \"I'd only just gotten used to that one,\" said {name}.", "carefully correcting a date on a form with a friend"],
    ["Join them", "calm", "It's quiet back here. Everyone's left. You know how everything turns out. There's still some of the good cereal.", "eating cereal in an empty, peaceful room"],
    ["Ask what year it is there", "joy", "\"Same as here,\" said {name}, looking around, \"but we haven't had this conversation.\"", "looking around a room with wonder"],
  ], "{name} came through on their own around lunchtime. They brought the leftovers."),
  on("groundhog", date(2, 2), "The shadow", "It's Groundhog Day. {name} came out of the house, saw their own shadow, and went back in. That's it for six weeks.", "at a front door recoiling from their own shadow", [
    ["Coax them out", "fed", "You left a trail of crackers. They ate them all from inside, with a rake.", "reaching out of a doorway with a rake toward a cracker"],
    ["Alert the press", "proud", "A local reporter came. {name} spoke to him through the mail slot. \"It was right behind me,\" they said.", "giving an interview through a mail slot"],
    ["Tell them it's happened before", "joy", "\"It's Groundhog Day. {name} came out of the house\" you began. They'd already gone back in.", "retreating into a house for the second time"],
  ], "The actual groundhog said it'd be an early spring. {name} has written to him. It's a cold letter."),
  on("valentine", date(2, 14), "A secret admirer", "{name} got an anonymous valentine. It says \"I see how hard you try.\" They've narrowed it down to the bank, the dentist, and the toaster.", "holding a handmade card and squinting at a toaster", [
    ["Say it was you", "bond", "\"I know,\" said {name}. \"I just wanted to go through the others.\" They've put it on the fridge. It's the only thing on there with a magnet of its own.", "pinning a card to a refrigerator with care"],
    ["Blame the toaster", "joy", "{name} made toast, slowly, with eye contact. It popped early. They both looked away.", "making meaningful eye contact with a toaster"],
    ["Compare handwriting", "sore", "It's {name}'s. They'd sent it in January, when they were low, and forgotten. \"Well,\" they said, after a bit, \"they're right.\"", "comparing two handwriting samples, quietly moved"],
  ], "{name} wrote back to all three. The bank's replied. It'd love to talk about their options."),
  on("fool", date(4, 1), "April first", "It's April Fool's Day. {name} says there's a horse in the bathroom. They're smiling. You can hear a horse.", "grinning outside a closed bathroom door", [
    ["Open the door", "joy", "It's a recording. {name} laughed until they had to sit down. Behind them, a horse walked past the window. Neither of you has brought it up.", "doubled over laughing as a horse passes a window behind them"],
    ["Don't fall for it", "sore", "\"Fine,\" said {name}, and let you use the bathroom. There was a horse in the bathroom.", "standing in a hallway with arms folded and a satisfied look"],
    ["Prank them back", "proud", "You told them it was the second. They canceled two jokes and apologized to a man in advance.", "crossing things off a list in dismay"],
  ], "{name} pranked themself, by setting the clock ahead an hour and forgetting. They got there early. They were delighted. They'd never been early."),
  on("spring", nth(3, 0, 2), "An hour short", "The clocks went forward. {name} has lost an hour. They've been through the couch. They've been through the bins.", "searching under couch cushions with a flashlight", [
    ["Help them look", "tired", "It took you an hour. So now that's two.", "on hands and knees with a flashlight beside a friend"],
    ["Say it's coming back", "calm", "\"When?\" You said November. {name} has left the porch light on.", "switching on a porch light and gazing down the road"],
    ["Give them one of yours", "bond", "You sat with them from three to four. They've counted it. They say it was in very good condition.", "sitting quietly side by side on a porch"],
  ], "They filed a report. Under VALUE they put \"it was a good one, I'd been going to nap in it.\""),
  on("fall", nth(11, 0, 1), "The spare hour", "The clocks went back. {name} has been given an extra hour. They've been so careful with it that they've used forty minutes deciding.", "holding a clock with both hands, paralyzed by choice", [
    ["Nap", "calm", "They went to sleep with it in their hands. When they woke up, it was gone, and it was exactly the same time as before.", "asleep clutching an alarm clock"],
    ["Do something great", "mess", "You started a mural. You've got a mural that's four feet wide and mostly a knee.", "in front of a wall with an unfinished mural of a knee"],
    ["Save it", "proud", "It's in the freezer, with a label. {name} says there'll be a day when we need it, and then you'll all be sorry you laughed.", "placing a labeled jar in a freezer"],
  ], "{name} spent it telling people about it. That's what it was for, in the end."),
  on("thanks", nth(11, 4, 4), "Thanks", "Everyone's going around the table to say what they're thankful for. It's {name}'s turn. They've brought slides.", "standing at a dinner table beside a projector screen", [
    ["\"Go on, then\"", "proud", "Slide one is a chair. \"This got me through March,\" said {name}. By slide six there wasn't a dry eye. Slide six is you, asleep.", "clicking through slides as dinner guests dab their eyes"],
    ["Pass the potatoes", "fed", "They went past the projector. For a moment there were potatoes on everyone. {name} says that's slide four.", "a dinner table lit by a projection of mashed potatoes"],
    ["Ask for the short version", "bond", "{name} thought about it, and turned off the projector. \"This,\" they said, and sat down.", "sitting down at a warm crowded table"],
  ], "{name} said it to the oven, while nobody was in there. It had been a big day for the oven."),
  on("halloween", date(10, 31), "The costume", "It's Halloween. {name} is going as a sheet. Not a ghost. They were very clear with the man at the door.", "wearing a plain bed sheet with great dignity", [
    ["Ask what kind of sheet", "calm", "\"Fitted,\" said {name}. It explains why they're having trouble with the corners.", "struggling with the elastic corner of a sheet costume"],
    ["Go as a pillow", "bond", "You were a set. An old woman gave you both extra. She'd had a long day. She asked if she could lean.", "a person in a sheet and a person dressed as a pillow at a doorstep"],
    ["Hand out candy", "joy", "A child came dressed as {name}. Nobody could say how he knew. He was very good. {name} gave him the whole bowl, to go away.", "in a doorway face to face with a child dressed identically"],
  ], "A real ghost came by and told {name} the costume was a bit much."),
  on("wrapping", date(12, 23, 24), "Some wrapping", "{name} is wrapping presents. They've wrapped the tape. It's in there somewhere. They've had to go in after it.", "tangled in wrapping paper on a living room floor", [
    ["Send in help", "mess", "You're in there too now. It's warm. There's a bow on you. {name} says to stay calm and follow the crinkling.", "two people inside a heap of wrapping paper"],
    ["Guess the presents", "joy", "\"It's a surprise,\" said {name}. It's a ladder. It's wrapped exactly like a ladder. You said \"scarf.\" They've never been so happy.", "standing proudly beside an obviously ladder-shaped present"],
    ["Hold the ribbon", "bond", "You put your finger on the knot. That was an hour ago. It's in the bow. {name} says you're part of it now, and they've written a tag.", "tying a ribbon around someone's finger with concentration"],
  ], "Everything's wrapped. {name} isn't sure what any of it is. They've labeled one \"probably {other}.\""),
  on("december25", date(12, 25), "The thank-you face", "{name} got a present, and they've been practicing the face. They've got the face on now. They haven't opened it yet.", "holding an unopened present with a frozen expression of delight", [
    ["\"Open it\"", "joy", "It was the thing they wanted. They didn't have a face for that. They had to go and stand in the hall.", "facing a hallway wall, overcome, holding a gift"],
    ["Tell them to relax", "sore", "\"This is relaxed,\" said {name}, through the teeth.", "grinning rigidly over a wrapped present"],
    ["Do the face back", "bond", "You held it for a full minute. It got real somewhere around the middle.", "two people beaming at each other over a present"],
  ], "It's a candle. {name} said \"a candle\" eleven ways, and meant about four."),
  on("cold", months(1, 2), "The good coat", "It's cold out. {name} has put on everything they own. They can't put their arms down. They've been knocked over by a leaf.", "lying on the ground in enormous layers of coats", [
    ["Roll them home", "bond", "It was downhill. They said hello to three neighbors, once each time they came around.", "being rolled along a sidewalk in a ball of coats"],
    ["Take off a layer", "calm", "You found a sweater from two winters ago, and in it, a sandwich, and, further down, {name}. They'd been wondering what had happened to all three.", "emerging from layers of clothing holding an old sandwich"],
    ["Leave them a minute", "joy", "Two children have started a snowman around them. {name} says to let them finish. It's nice to be part of something.", "being built into a snowman by two children"],
  ], "{name} got up at the third try, on a slope, with the wind behind them. A man applauded with his mittens. It made no sound."),
  on("hot", months(7, 8), "The heat", "It's hot. {name} has moved into the freezer aisle at the supermarket. They've put up a small curtain.", "sitting behind a small curtain in a supermarket freezer aisle", [
    ["Visit", "fed", "They had you in for peas. They've got a system. When someone needs the waffles, everybody lifts their feet.", "hosting a guest among frozen vegetables"],
    ["Get them out", "sore", "\"I've got neighbors here,\" said {name}. There's a man in ice cream. He waved a little spoon.", "gesturing at a neighbor in a freezer aisle"],
    ["Move in", "calm", "You took yogurts. The view's not as good, but there's a breeze every time someone's hungry.", "lounging beside an open refrigerated case"],
  ], "The manager's given {name} a name badge. It was easier. They've sold four pizzas."),
  on("leaves", months(10, 11), "The pile", "{name} raked every leaf in the yard into one perfect pile. It took all day. They're standing guard. The wind's across the street, looking casual.", "guarding a perfect pile of leaves with a rake", [
    ["Jump in it", "joy", "You looked at {name}. {name} looked at the pile. They went first. It had been building up since they were about six.", "leaping into a pile of leaves with arms spread"],
    ["Stand guard too", "tired", "You did the back. It came from above. It was over in four seconds. {name} is still holding the rake.", "standing amid swirling leaves gripping a rake"],
    ["Talk to the wind", "proud", "You asked it nicely. It thought about it, and did next door's.", "watching leaves blow around only in the neighbor's yard"],
  ], "One more leaf came down, right on the top. {name} looked up at the tree. The tree had been waiting all day to do that."),
];

/** For two Homies in the same house. */
const PAIRS: Arc[] = [
  two("line", "The line", "{name} and {other} have put tape down the middle of the room. {name} has the couch. {other} has the door. Nobody thought about the bathroom.", "sitting on a couch behind a line of tape on the floor", [
    ["Negotiate", "calm", "There's a treaty. One crossing, daily, in exchange for a cushion. {other} wants it noted that they've got a lot of cushions now.", "exchanging a cushion across a line of tape"],
    ["Take a side", "sore", "You stepped over to {name}'s. {other} lifted the tape, quietly, and moved it in a foot.", "watching a tape line get moved closer"],
    ["Pull up the tape", "bond", "They both stood where it had been. \"It's very big in here,\" said {other}. {name} said it was. They've moved a bit closer together.", "standing together in the middle of a room"],
  ], "They made up through the wall. There isn't a wall. They'd built one by then."),
  two("handshake", "The handshake", "{name} and {other} have a secret handshake. It's four minutes long. They do it every time one of them comes back into the room.", "mid elaborate handshake with a housemate", [
    ["Learn it", "joy", "You got as far as the elbow part. There's a spin after that, and then a short interval.", "attempting an elaborate handshake, tangled at the elbows"],
    ["Ask them to stop", "sore", "They stopped. Now when one of them comes in they just look at each other, and you can tell they're both doing it inside.", "exchanging a loaded look across a room"],
    ["Time it", "proud", "Three minutes fifty-one. They cried. They did it again, to celebrate, and lost the record.", "celebrating beside a stopwatch"],
  ], "{other} went to get the mail. They were gone for ten seconds. Dinner was late."),
  two("polite", "After you", "{name} and {other} have reached the same door at the same time. \"After you,\" said {name}. \"After you,\" said {other}. That was this morning.", "gesturing politely at a doorway opposite a housemate", [
    ["Go through yourself", "joy", "They both said \"well,\" at the same time. They've gone off together. It's what finally got them through.", "two housemates sharing one outraged expression"],
    ["Push them both", "mess", "They're stuck. In the doorway. Side by side. \"Sorry,\" said {name}. \"No, no,\" said {other}, \"I'm sorry.\"", "wedged side by side in a doorway, apologizing"],
    ["Bring chairs", "calm", "They're very comfortable. {other} offered {name} the better chair. You've had to leave.", "two people on chairs either side of a doorway, each offering theirs"],
  ], "{other} took the window. {name} heard them land. They took the window as well, so nobody'd feel bad."),
  two("swap", "Swapped", "{name} and {other} have swapped lives for the day. They live in the same house. They've mostly swapped mugs.", "drinking warily from someone else's mug", [
    ["Go along with it", "joy", "You called {name} \"{other}\" all day. {other} got up to answer twice and sat down again, devastated.", "answering to the wrong name with confidence"],
    ["Ask how it's going", "calm", "\"It's a lot of pressure,\" said {name}, stirring. \"Everyone expects so much of me.\" They looked across at {other} with real respect.", "gazing at a housemate with new respect"],
    ["Swap back", "bond", "They gave the mugs back with both hands. \"I didn't know,\" said {other}. \"No,\" said {name}. \"Nobody does.\"", "solemnly exchanging mugs with a housemate"],
  ], "At bedtime they both went to the wrong bed, and lay there, thinking about each other's ceilings."),
  two("whisper", "Whispering", "{name} and {other} were whispering. You came in, and they stopped. {other} is looking at a lamp. {name} said \"so, anyway, lamps.\"", "standing guiltily beside a housemate and a lamp", [
    ["Ask what it was", "calm", "It really was lamps. They'd been whispering so the big light wouldn't hear.", "glancing up nervously at a ceiling light"],
    ["Talk about lamps", "joy", "You went for forty minutes. They kept looking at each other. You know a great deal about lamps. They hadn't been ready for that.", "listening politely to a very long lecture about a lamp"],
    ["Leave and listen", "sore", "\"Are they gone?\" said {other}. \"They're behind the door,\" said {name}. \"They always do the door.\"", "whispering while looking directly at a closed door"],
  ], "It's a surprise party. It isn't for you. It's for the lamp."),
  two("band-aid", "The jar of change", "{name} and {other} have been saving coins in a jar for something. It's full. Neither of them can remember what it was for.", "staring at a full jar of coins beside a housemate", [
    ["Buy another jar", "joy", "It cost exactly one jar's worth. They've got an empty jar now, and a great feeling about the future.", "holding up an empty jar triumphantly"],
    ["Count it", "tired", "Sixty-one dollars, a button, and a note in both their handwriting. It says \"you'll know.\" They don't.", "reading a note at a table covered in coins"],
    ["Give them a hint", "bond", "You said \"was it for a rainy day?\" It was raining. They went out and stood in it with the jar. They say that was it.", "standing in the rain with a jar of coins, smiling"],
  ], "{other} remembered in the middle of the night, sat up, said it out loud, and went back to sleep. {name} only caught \"stilts.\""),
  two("chess", "The long game", "{name} and {other} have been playing chess for three weeks. {name} has just found out that it's checkers.", "at a game board with a housemate, realization dawning", [
    ["Tell {other}", "sore", "\"I know,\" said {other}. \"I've been waiting for you to get there.\" They took eleven pieces.", "watching a housemate sweep the board"],
    ["Keep quiet", "calm", "{name} moved a checker like a horse. {other} looked at it for a long time, and then moved one like a bishop. It's the best game they've ever had.", "moving a checker with a cunning look"],
    ["Declare a draw", "bond", "They shook hands and left the board exactly as it was. Nobody's allowed to dust it. It's got its own light.", "shaking hands across a game board"],
  ], "They've agreed to finish it tomorrow. They've agreed that every day. It's how they say goodnight."),
  two("debate", "Settle something", "{name} and {other} want you to settle something. Is the bath a very big cup? They've each prepared a statement.", "at a makeshift podium beside a bathtub, facing a housemate", [
    ["It's a cup", "proud", "{name} raised both arms. {other} asked for a recount. There's one of you.", "raising both arms in triumph beside a bathtub"],
    ["It's not a cup", "sore", "\"Then what have I been drinking out of?\" said {name}. Everyone went quiet. {other} withdrew the question.", "standing by a bathtub holding a very long straw"],
    ["Ask for more time", "joy", "You've been given until Thursday. They've started leaving things on your pillow. Yesterday it was a very small bath.", "placing a tiny bathtub on a pillow"],
  ], "It went to {other}, on a technicality. The technicality's that they got in."),
  two("shift", "The spider shift", "{name} and {other} are taking turns watching a spider. If nobody watches it, it might move. That's the whole plan. They're on day two.", "watching a wall spider through binoculars beside a sleeping housemate", [
    ["Take a shift", "tired", "You blinked. It's not there. You've drawn one, on the wall, and handed over to {other}. You can't live like this.", "handing over binoculars beside a drawn-on spider"],
    ["Move the spider", "calm", "It went outside in a cup. They've kept the schedule. They watch where it was. \"You don't just stop,\" said {name}.", "staring at an empty patch of wall"],
    ["Ask the spider", "joy", "It's been watching them too. It's alone, though. It hasn't slept. It'd love someone to take over at six.", "leaning in to listen to a spider"],
  ], "They both dropped off at once. In the morning, they each had a very small blanket."),
  two("diary", "Wrong diary", "{name} read {other}'s diary by mistake. It was open. It was on a stand. There was a little light on it.", "leaning over a diary displayed on a lit stand", [
    ["Ask what it says", "joy", "\"'{name} is reading this,'\" read {name}, \"'and hasn't done the dishes.'\"", "reading a diary with growing horror"],
    ["Tell {other}", "bond", "\"Which part?\" said {other}, coming in with a chair. They'd been hoping. They did the whole of June, with voices.", "listening as a housemate performs from a diary"],
    ["Close it", "proud", "{name} closed it and walked off. {other} was behind the curtain. They've written \"disappointed\" in it, and left it open.", "walking away from a diary as a curtain twitches"],
  ], "{name} fixed a comma. {other} noticed right away. They're not speaking, but the comma's staying."),
  two("dish", "The last one", "There's one dumpling left. {name} says {other} should have it. {other} says {name} should have it. Nobody's breathed for a while.", "staring at one last dumpling across from a housemate", [
    ["Eat it", "fed", "It was the best dumpling you've ever had. They watched you chew. They'll be bringing this up when you're old.", "watching someone eat a dumpling with silent outrage"],
    ["Cut it in half", "sore", "You used a ruler. One half's bigger. They each pointed at the other's.", "examining two dumpling halves with a ruler"],
    ["Make more", "bond", "There are forty now. They ate thirty-nine, laughing. There's one left.", "falling silent over a plate with one dumpling"],
  ], "They've framed it. {other} says it was never about the dumpling. {name} looks at it, some nights, with a fork."),
  two("twin", "The same shirt", "{name} and {other} have come downstairs in the same shirt. Neither of them owns that shirt.", "at the foot of the stairs beside a housemate in an identical shirt", [
    ["Get one too", "joy", "There was one on your bed. It fits. It's very soft. You've all stopped asking.", "three people in identical shirts looking calmly ahead"],
    ["Ask them to change", "sore", "They went up. They came down in a different shirt. The same one. {other} sat on the bottom step for a while.", "two people in matching shirts sitting on stairs in defeat"],
    ["Check the label", "calm", "It says IF FOUND, RETURN TO SHIRT.", "peering at a clothing label over someone's shoulder"],
  ], "A man at the bus stop had it on as well. All three of them nodded. It's going well, apparently."),
];

export const MOMENTS: Arc[] = [...TIMED, ...PAIRS];
