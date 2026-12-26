import { arc } from "./build";
import type { Arc } from "./types";

/**
 * One hundred, in order. Each Homie climbs from the bottom, and every rung has
 * to be stranger than the one under it. The tone never changes: the stranger
 * it gets, the calmer it's reported. Add new ones by where they belong, not at
 * the end. Number 100 stays last.
 */
const RUNGS: Arc[] = [
  // 1-10. The house.
  arc("sock", "The good sock", "One sock came back from the laundromat that isn't {name}'s. It's nicer than any of {name}'s socks. The other socks have noticed.", "admiring one very elegant sock among plain ones", [
    ["Wear it", "proud", "{name} wore it to the store. People held doors.", "striding into a store wearing one magnificent sock while strangers hold the door"],
    ["Return it", "bond", "The laundromat has a board for this. There's a photo of a man with one bare foot, and the word WAITING.", "at a laundromat notice board looking at a photo of a man with one bare foot"],
    ["Buy it a match", "sore", "They bought six. It was polite to all of them. You can't force it.", "introducing a fancy sock to a row of other socks"],
  ], "{name} gave the sock its own drawer. The others have been told it's temporary."),
  arc("recipe", "Until done", "The recipe says \"cook until done.\" {name} has been cooking since Tuesday.", "exhausted at a stove surrounded by days of dishes", [
    ["Take it off the heat", "calm", "It started as soup. It's a countertop now. It's a good countertop.", "knocking on a perfectly solid slab of soup"],
    ["Call the author", "bond", "She's ninety-one. \"You're still going?\" she said. She put her daughter on, and then the whole table.", "on the phone at the stove, stirring"],
    ["Keep going", "proud", "On Friday it was done. {name} knew right away. There was a sound, like a door closing politely.", "standing over a glowing pot in quiet triumph"],
  ], "{name} ate it in stages. They say Wednesday was its best day."),
  arc("elevator", "Hold the door", "{name} held the elevator for a man who was a little too far away. He's still coming. It's been seven minutes.", "holding an elevator door with both arms, sweating", [
    ["Keep holding", "bond", "He made it. He could hardly speak. He'd been going to take the stairs, but he saw {name}'s face.", "in an elevator beside a man bent double from running"],
    ["Let it close", "sore", "{name} let go. The doors closed on eye contact. He's the new upstairs neighbor. He brought down a pie, with one piece missing.", "watching elevator doors close on a heartbroken stranger"],
    ["Walk out to meet him", "joy", "They met halfway, shook hands, and turned around. The elevator had left. They've both been very positive about it.", "shaking hands with a stranger in the middle of a long lobby"],
  ], "The elevator gave up first. It's asked not to be held like that again."),
  arc("floss", "A small lie", "{name} told the dentist they floss. It's gotten out of hand. They've been asked to give a talk.", "at a podium in front of an enormous picture of teeth", [
    ["Come clean", "bond", "The dentist took off her mask. \"Nobody does,\" she said. \"I thought you were the one.\"", "in a dentist's chair confessing to a dentist who has removed her mask"],
    ["Give the talk", "proud", "{name} opened with \"It's about showing up.\" Four hundred people stood. A man in the third row threw his toothpick away.", "receiving a standing ovation from an auditorium of dentists", { gives: "flossbus" }],
    ["Start flossing", "calm", "They did it once. Something in the building relaxed.", "flossing in a bathroom mirror with solemn focus"],
  ], "{name} is the face of floss now. There's a bus.", { aloneGives: "flossbus" }),
  arc("library", "Eleven years late", "{name} has a library book that's eleven years late. The library has sent a card. It's a birthday card.", "holding a birthday card and a very old library book", [
    ["Take the book back", "bond", "The librarian held it for a while. \"Everybody's asked about you,\" she said. There was a gap on the shelf. It had been dusted.", "handing a worn book to an emotional librarian"],
    ["Pay the fine", "joy", "It came to four dollars. {name} has been living under another name.", "at a library desk stunned by a tiny receipt, wearing a fake beard"],
    ["Stay quiet", "sore", "The bookmobile's parked outside. It's been there since Monday, with the engine running.", "peeking through blinds at a bookmobile parked across the street"],
  ], "{name} finally read it. It's about a man who gives something back. They've put it under the bed."),
  arc("plant", "The plant", "{name}'s houseplant is plastic. {name} has watered it for two years. It's grown.", "watering a very large plastic plant", [
    ["\"Stop watering it\"", "sore", "By Thursday it had drooped. Nobody can explain it to {name}, because nobody can explain it.", "looking at a wilting plastic plant"],
    ["Tell them it's plastic", "bond", "\"I know,\" said {name}, very quietly. \"Not in front of him.\"", "covering the leaves of a plastic plant as if covering its ears"],
    ["Give it a bigger pot", "joy", "There were roots. Wrapped around the roots there was a receipt, for one plant, plastic.", "repotting a plastic plant with real roots"],
  ], "There's a new leaf. It has a barcode."),
  arc("hail", "The arm", "{name} waved at someone who was waving at someone else. To cover for it they kept the arm up. They've been hailing cabs for an hour.", "on a curb with one arm raised, committed", [
    ["Get in one", "joy", "The driver asked where to. \"Where do people usually go?\" said {name}. It was a lovely afternoon.", "leaning out of a taxi window enjoying the breeze"],
    ["Put the arm down", "sore", "They tried. A line had formed behind it.", "with an arm raised at the front of a long line of people"],
    ["Wave at somebody new", "mess", "That person waved back, then looked behind them, then kept theirs up. It's spread as far as the bridge.", "on a street where everyone is waving uncertainly"],
  ], "{name} has been given a vest and a whistle. Traffic's never been better."),
  arc("pizza", "One pizza", "{name} ordered one pizza. The driver brought it and won't leave. He'd like to see how it goes.", "about to bite a slice of pizza while a delivery driver watches closely", [
    ["Let him watch", "fed", "He closed his eyes at the first bite. \"I told them,\" he said. \"I told them it was a good one.\" He drove away slowly.", "eating pizza while a delivery driver wipes away a tear"],
    ["Offer him a slice", "bond", "\"I couldn't,\" he said, and took a plate out of his jacket.", "sharing pizza with a delivery driver who brought his own plate"],
    ["Tip him again", "mess", "He tipped {name} back. It's up to three hundred dollars, and neither of them knows how to stop.", "in a doorway exchanging cash back and forth with a delivery driver"],
  ], "He's still there. {name} knows his mother's name now. She's doing better."),
  arc("nap", "Twenty minutes", "{name} lay down for twenty minutes and woke up with a tan.", "waking on a couch with an obvious suntan", [
    ["Check their pockets", "joy", "A hotel key, some sand, and a photo of {name} with their arms around two waiters.", "holding up a hotel key with sand falling from their pockets"],
    ["Ask around", "sore", "\"You looked so happy out there,\" said {other}. They won't say where \"there\" is.", "asking a neighbor a question over a fence, sunburned"],
    ["Go back to sleep", "calm", "They came back with a suitcase. It isn't theirs. They know what's in it.", "waking on a couch hugging a small suitcase"],
  ], "A postcard came. It's in {name}'s handwriting. \"You two would hate it here,\" it says. \"I'm staying till three.\""),
  arc("couch", "Under the cushion", "There was one couch cushion nobody had ever looked under. {name} looked. There's a smaller couch.", "lifting a couch cushion to find a tiny couch beneath", [
    ["Sit on it", "joy", "It's more comfortable. The big couch made a noise.", "perched on a tiny couch on top of a big couch"],
    ["Look under its cushion", "calm", "There was a smaller one. {name} kept going. The last couch is the size of a tooth, and somebody had been sitting on it.", "examining a couch the size of a tooth with a magnifying glass"],
    ["Put the cushion back", "calm", "Some things are the couch's business.", "gently replacing a couch cushion and looking away"],
  ], "There was a loveseat by the door this morning. The couch looks tired."),

  // 11-20. The things in the house have views.
  arc("toaster", "Two weeks' notice", "The toaster has handed in its notice. It's written on toast.", "reading a slice of toast like a formal letter", [
    ["Accept it", "bond", "You had a small party. The kettle said a few words. It went on longer than anyone wanted.", "at a retirement party for a toaster with a cake"],
    ["Make a counter-offer", "sore", "It wants bagels, weekends, and the blender gone. The blender was right there.", "negotiating with a toaster while a blender looks on"],
    ["Ask why", "sore", "The next slice said IT'S NOT YOU. The one after that was burnt.", "holding two slices of toast, one badly burnt, looking wounded"],
  ], "The toaster is training its replacement. It's a smaller toaster. It's very nervous."),
  arc("gps", "Turn right", "{name}'s phone said \"turn right.\" {name} was lying in bed.", "lying in bed staring at a glowing phone", [
    ["Turn right", "joy", "They rolled off the bed. \"You have arrived,\" it said.", "on the floor beside the bed holding a phone"],
    ["Turn left", "sore", "\"Recalculating,\" it said, and then it sighed. {name} hadn't known it could do that.", "in bed facing away from a phone that looks disappointed"],
    ["Ask where it's going", "calm", "\"I just wanted to see if you'd do it,\" said the phone.", "sitting up in bed confronting a phone"],
  ], "{name} did everything it said for an hour. They're in a different bed now. It's better."),
  arc("mirror", "Late", "{name}'s reflection was late this morning. It came in at quarter past eight with a coffee.", "in front of a mirror whose reflection is just arriving with a coffee", [
    ["Say something", "sore", "\"Traffic,\" it said. There's no traffic in there. {name} has decided to let it go, once.", "arguing with their own reflection"],
    ["Dock its pay", "mess", "It's working to rule. All day it only did the left side.", "looking into a mirror where only half the reflection appears"],
    ["Be later", "sore", "{name} showed up at noon. It was sitting there with the lights off.", "arriving at a mirror where the reflection sits waiting in the dark"],
  ], "It brought {name} a coffee too. It's on the wrong side of the glass. It's the thought."),
  arc("cheese", "Wrong address", "{name} got somebody else's mail and answered it, to be polite. They're now president of a cheese club in Ohio. There's been tension.", "at a desk buried in letters and small wheels of cheese", [
    ["Resign", "sore", "The vote to accept it was ten to ten. The tiebreaker is {name}.", "alone at a long table casting a deciding vote"],
    ["Settle the dispute", "proud", "It was about Gary. It was always about Gary. {name} has moved Gary to brie.", "mediating between two groups of stern cheese enthusiasts"],
    ["Go to Ohio", "fed", "They'd built {name} a chair. It isn't made of cheese, but they wanted {name} to know it was discussed.", "seated on an ornate chair in a hall full of cheese enthusiasts"],
  ], "The newsletter's out. {name} is on the cover. They look tired, but fair."),
  arc("statue", "The arm", "The statue in the park has moved its arm. {name} is the only one who's noticed. It's pointing at {name}.", "in a park being pointed at by a bronze statue", [
    ["Go up to it", "sore", "There's a plaque. It used to say FOUNDER. It says THIS ONE.", "reading a plaque at the feet of a pointing statue"],
    ["Point back", "proud", "It was the first to look away.", "pointing sternly at a statue that is looking away"],
    ["Stand somewhere else", "bond", "It kept pointing at the first spot. The city's put a bench there, with {name}'s name on it. It's a nice bench.", "sitting contentedly on a park bench near a pointing statue"],
  ], "The city moved the arm back and apologized. They apologized to the statue."),
  arc("bankdog", "The dog has an appointment", "{name} is walking a dog for a neighbor. An hour in, it stopped outside a bank and went in. They were expecting it.", "holding a leash outside a bank as a dog walks in confidently", [
    ["Wait outside", "calm", "It came out with a pen and a wall calendar. It didn't say how it went. It pulled a little less.", "outside a bank greeting a dog carrying a wall calendar"],
    ["Go in with it", "sore", "It asked {name} to wait in the lobby. Not with words. With a look, and then a door.", "waiting in a bank lobby beside a closed office door"],
    ["Take it home", "sore", "The bank called the house that evening. They didn't ask for {name}.", "holding out a telephone to a dog"],
  ], "{name} co-signed."),
  arc("shadow", "The hat", "{name}'s shadow is wearing a hat. {name} isn't.", "on a sunny street noticing their shadow has a hat", [
    ["Buy the hat", "sore", "They wore it home. The shadow had switched to a scarf.", "in a new hat, annoyed at a shadow wearing a scarf"],
    ["Compliment it", "joy", "It stood up straighter. Now {name} looks like they're slouching.", "beside a shadow that is standing much taller"],
    ["Wait for dark", "calm", "It came off with everything else. In the morning there were two hats.", "at sunrise looking at a shadow wearing two hats"],
  ], "{name} and the shadow have agreed on hats for special occasions. The shadow thinks Tuesdays count."),
  arc("admiral", "Speaking", "A wrong number asked for the admiral. {name} said \"speaking.\" They'd only wanted to help.", "on a kitchen phone standing at attention", [
    ["Keep it up", "proud", "\"Do we turn around, sir?\" asked the voice. {name} said yes. On the news tonight, several ships look relieved.", "saluting a kitchen telephone", { gives: "admiral" }],
    ["Confess", "bond", "\"We know,\" said the voice. \"You're doing better than the last one.\"", "confessing into a telephone with a hand on their heart", { gives: "admiral" }],
    ["Hang up", "sore", "It rang again. \"Understood, sir,\" said the voice. \"Radio silence.\"", "staring at a telephone they have just hung up", { gives: "admiral" }],
  ], "{name} sleeps beside the phone. They've started looking at the horizon.", { aloneGives: "admiral" }),
  arc("snowman", "He's fine", "It's seventy degrees out. There's a snowman on the lawn. He's fine.", "on a sunny green lawn beside a perfectly intact snowman", [
    ["Ask how", "sore", "He says he's never thought about it. Now he's thinking about it.", "talking to a snowman who looks suddenly worried"],
    ["Bring him a fan", "calm", "He handed it back. \"I run hot,\" he said.", "offering an electric fan to a snowman on a warm day"],
    ["Invite him in", "bond", "He finds the kitchen drafty. He's borrowed {name}'s robe.", "in a kitchen with a snowman wearing a bathrobe", { gives: "snowman" }],
  ], "There are two of them now. They've put up a fence.", { aloneGives: "snowman" }),
  arc("applause", "Applause", "Whenever {name} leaves a room, there's applause. It isn't clear where from. It isn't clear how they mean it.", "pausing in a doorway, listening", [
    ["Take a bow", "proud", "It got louder. Somebody threw a flower. It was one of {name}'s flowers.", "bowing in a living room doorway as a flower lands"],
    ["Stay in the room", "sore", "After an hour, somebody coughed.", "sitting alone in a room, feeling watched"],
    ["Leave again, better", "joy", "It was warmer this time. {name} is working on the door.", "making a dramatic exit from a kitchen"],
  ], "{name} went out for milk and came back for the reviews. They're mixed."),

  // 21-30. The neighborhood is in on it.
  arc("ownmuseum", "The museum of {name}", "A small museum has opened across the street. It's about {name}. It's four dollars.", "outside a small museum with their own face on the banner", [
    ["Go in", "sore", "There's a wax {name} by the door. It's better dressed. A child asked {name} not to touch it.", "in a museum beside a better-dressed wax figure of themself", { gives: "museum" }],
    ["Apply for a job there", "sore", "They were told they don't have enough experience.", "in a job interview beneath a portrait of themself", { gives: "museum" }],
    ["Complain", "proud", "The complaint's been added to the collection. It's in the east wing, beautifully lit.", "looking at their own framed complaint letter in a gallery", { gives: "museum" }],
  ], "{name} bought an annual pass. They've been twice. They had to sit down at the lunchbox.", { aloneGives: "museum" }),
  arc("parade", "The parade", "There's a parade coming down the street. {name} asked what it was for. \"We were hoping you knew,\" said the man with the drum.", "on a curb as a confused marching band arrives", [
    ["Lead it", "tired", "{name} walked in front for six miles. They're in another county. It's grown.", "leading a huge parade down a country road"],
    ["Make something up", "bond", "\"It's for Linda,\" said {name}. Across the street, Linda came out onto her porch. She'd waited a long time.", "beside a marching band saluting an emotional woman on her porch"],
    ["Go inside", "mess", "It went in too. The tuba had trouble on the stairs.", "in a hallway crammed with a marching band"],
  ], "It's been parked outside since noon. They're sharing sandwiches. One of the horses is asleep."),
  arc("understudy", "The understudy", "{name} has an understudy. She's been across the street all week with a clipboard. She knows all the lines.", "being studied by a woman with a clipboard across the street", [
    ["Go and meet her", "sore", "She shook {name}'s hand and said, \"Break a leg.\" She looked at the leg for quite a while.", "shaking hands with an intense woman holding a clipboard"],
    ["Take a sick day", "joy", "She went on. The neighbors are calling it a revelation. The plant perked up.", "in bed peeking through a door at someone living their life better", { gives: "understudy" }],
    ["Let her go", "sore", "\"From the top?\" she said, in {name}'s voice.", "face to face with a woman copying their exact posture"],
  ], "{name} overslept. The day had already been done. It was good work.", { aloneGives: "understudy" }),
  arc("captain", "Block captain", "The street held a vote for block captain. {name} ran. They lost to a tree. It wasn't close.", "at a small podium beside a large tree wearing a sash", [
    ["Concede", "proud", "{name} gave a gracious speech. The tree said nothing. The crowd went wild.", "giving a speech beside a tree as a crowd cheers the tree"],
    ["Ask for a recount", "sore", "They counted again. {name} lost by more. One of the new votes was in {name}'s handwriting.", "counting paper ballots with growing suspicion of themself"],
    ["Work for the tree", "bond", "The hours are long and it never explains itself. {name} would follow it anywhere. It hasn't gone anywhere.", "standing guard beside a tree in an earpiece"],
  ], "The tree promised shade and delivered shade. {name} has to respect that."),
  arc("lemonade", "The fine print", "Two children sold {name} a lemonade for fifty cents. The fine print is eleven pages.", "at a lemonade stand holding a very long contract", [
    ["Read it", "proud", "{name} owns the stand. And its debts. And, on alternate weekends, a bicycle.", "sitting behind a lemonade stand they now own, looking dazed"],
    ["Refuse to sign", "sore", "They were very nice about it. There's a lien on the porch.", "on a porch with an official notice while two children wave"],
    ["Renegotiate", "sore", "The younger one slid a napkin across the table. {name} looked at the number and slid it back. \"Everybody does that once,\" she said.", "in a tense negotiation with a very small child"],
    ["Call Marcus", "bond", "Marcus is nine. He read all of it in silence. \"You signed this?\" he said. He put a hand on {name}'s shoulder. He had to stand on a crate.", "being consoled by a small boy standing on a crate", { needs: "nemesis" }],
  ], "{name} finished the lemonade. That was clause four."),
  arc("bookclub", "Book club", "{name}'s book club has never mentioned a book. Tonight they brought shovels.", "in a cozy living room where everyone is holding a shovel", [
    ["Dig", "fed", "Six feet down there's a door. It was locked. \"Next month, then,\" said the host, and there was cake.", "at the edge of a hole in a garden eating cake with a book club", { gives: "bookclub" }],
    ["Ask about the book", "sore", "Everyone stopped chewing. \"We don't do that here,\" said a woman named Pam.", "raising a hand in a room full of people frozen mid-bite"],
    ["Offer to host", "proud", "They've handed over the map, the key, and the good dip.", "ceremonially receiving a key and a bowl of dip", { gives: "bookclub" }],
  ], "{name} brought a bookmark. They've been asked to be more careful."),
  arc("sandwich", "The {name}", "The deli has named a sandwich after {name}. It's the one nobody orders.", "looking up at a deli menu board with their own name on it", [
    ["Order it", "fed", "The kitchen went silent. An old cook came out, wiping his hands. \"I said somebody would,\" he told them.", "being served a sandwich by an emotional old cook"],
    ["Have it renamed", "sore", "It's called The Other One now. It sells out daily.", "watching a long line of people order a sandwich they used to be"],
    ["Recommend it", "sore", "A man took {name}'s advice. He ate half, put his hat on, and moved to another town.", "watching a man leave a deli forever"],
  ], "It's been taken off the menu. {name} went by anyway, and stood where it used to be."),
  arc("fog", "Local fog", "There's fog, but only around {name}. It's been three days. People are being kind about it.", "at a bus stop in a small personal cloud of fog", [
    ["Wave it away", "sore", "It took that hard. It's behind the shed.", "feeling guilty near a shed with fog peeking out behind it"],
    ["Use it", "proud", "{name} made an entrance at the post office. The clerk whispered, \"What do you want from us?\" {name} wanted stamps.", "emerging from dramatic fog at a post office counter"],
    ["Get a foghorn", "sore", "Something answered. It was closer than you'd like.", "holding a foghorn and slowly lowering it"],
    ["Call the fleet", "proud", "\"We see you, Admiral,\" said the voice. One after another, a row of lights came on across the duck pond.", "in fog beside a duck pond as ship lights glow through the mist", { needs: "admiral" }],
  ], "It lifted this morning. {name} has been leaving a window open, in case."),
  arc("honestly", "The bell", "Every time {name} says \"honestly,\" a bell rings somewhere.", "covering their mouth with both hands", [
    ["Say it again", "joy", "There was a man on the step with a suitcase. \"You rang,\" he said. He's in the spare room.", "opening the door to a man with a suitcase"],
    ["Stop saying it", "sore", "{name} got as far as lunch. Then they said \"frankly,\" and it was a gong.", "wincing at a dining table"],
    ["Find the bell", "bond", "It's in a field. There's a woman beside it with a rope and a list. \"Honestly?\" she said, and sighed, and had to ring it.", "in a field with a weary woman ringing a large bell"],
  ], "{name} gave up talking for the day. Around six it rang once, softly, by itself."),
  arc("roundabout", "The roundabout", "{name} got onto a roundabout at eight this morning. They're messaging from inside it. There's a community.", "driving in a roundabout full of cheerful regulars", [
    ["\"Get out\"", "fed", "They signaled. Everyone waved. A woman passed a casserole through the window at speed. {name} is home now, leaning slightly to the left.", "receiving a casserole through a moving car window"],
    ["\"Stay\"", "proud", "They're on the council. It meets while moving. Everything comes back around.", "holding a meeting between cars circling a roundabout"],
    ["\"Send help\"", "sore", "Help went in at noon. Help has a bungalow now.", "waving at a tow truck that has joined the roundabout"],
  ], "{name} got out by accident. They've driven past twice since, just to look in."),

  // 31-40. The town starts to bend.
  arc("forecast", "Mostly {name}", "The forecast this morning said \"mostly {name}.\"", "watching a weather report with their own face over the map", [
    ["Go outside", "proud", "It was a lovely day. People stopped {name} to say so, and to thank them.", "being thanked by strangers on a sunny sidewalk", { gives: "weather" }],
    ["Stay in", "sore", "It was overcast by ten. A picnic had to be moved. They sent a photo of the picnic.", "guiltily holding a photo of a rained-out picnic"],
    ["Call the station", "proud", "\"Oh, good,\" they said. \"Can you do the weekend?\"", "on the phone looking up at the sky with new responsibility", { gives: "weather" }],
  ], "There's a ten percent chance of {name} by evening. They've gone to lie down.", { aloneGives: "weather" }),
  arc("townsign", "The town sign", "The sign at the edge of town says WELCOME. Under that, now, it says {NAME} IS SORRY. {name} doesn't know what for.", "staring up at a town welcome sign", [
    ["Apologize", "bond", "The mayor accepted, on behalf of the lake.", "apologizing to a mayor beside a lake"],
    ["Ask the mayor", "sore", "\"It hasn't happened yet,\" said the mayor, and checked her watch.", "with a mayor who is looking at her watch"],
    ["Repaint it", "fed", "It says {NAME} ISN'T SORRY. The next town over has sent a ham.", "on a ladder with a paintbrush, holding a ham"],
  ], "By evening it said {NAME} HAS BEEN FORGIVEN. There were fireworks, but not many."),
  arc("pothole", "The pothole", "{name} reported a pothole. The city sent a therapist. She's for the pothole.", "beside a pothole and a therapist in a folding chair", [
    ["Sit in", "calm", "It goes back further than anyone thought. About six feet.", "in a folding chair at a therapy session with a pothole"],
    ["Fill it in", "sore", "By morning it had opened up again. \"That's actually wonderful,\" said the therapist.", "holding a shovel while a therapist looks proud of a pothole"],
    ["Drive around it", "sore", "It noticed. It's asked {name} to say what they need to say.", "in a parked car beside a pothole, unable to meet its eye"],
  ], "The pothole's doing well. It's met a ditch."),
  arc("census", "The count", "A man from the census counted {name} twice. He says he's never been wrong.", "at the front door with a census taker holding a clipboard", [
    ["Show him around", "sore", "He stopped at the closet. \"And is that one eating?\" he asked.", "with a census taker who is pointing at a closed closet"],
    ["Accept it", "proud", "{name} gets two library cards, two coupons, and a long form about the other one's feelings.", "filling out paperwork beside an empty chair"],
    ["Ask him to count again", "sore", "\"Three,\" he said, and started packing up quickly.", "watching a census taker hurry down the path"],
  ], "They settled on one and a half. {name} is trying not to ask which half."),
  arc("capsule", "The time capsule", "The town opened its time capsule from 1974. It's all {name}'s stuff.", "in a crowd as a mayor lifts their belongings from a metal box", [
    ["Ask for it back", "sore", "There's a form. The form's from 1974. {name} had already filled it in.", "looking at an old form with their own signature"],
    ["Look through it", "fed", "Keys, a scarf, half of yesterday's sandwich. {name} finished the sandwich. \"They made things properly then,\" they said.", "eating a sandwich from a time capsule"],
    ["Put a note in", "joy", "{name} wrote HELLO. There was already a note. It said HELLO AGAIN.", "holding two notes above an open time capsule"],
  ], "{name} stood at the back and said nothing. The mayor held up their retainer. People clapped."),
  arc("nightbus", "The bus", "{name}'s bus went past their stop, and then past everybody's. The driver says it's \"finally going somewhere.\"", "on a city bus driving past the edge of town", [
    ["\"Stay on\"", "bond", "It was the sea, at sunset. Fourteen strangers took their shoes off. The fare home was exact change, and everyone had it.", "on a beach at sunset with bus passengers and a parked city bus"],
    ["\"Pull the cord\"", "sore", "The bus thought about it. You could feel it think.", "pulling the stop cord on a bus with a worried look"],
    ["\"Talk to the driver\"", "sore", "\"I'm not the driver,\" he said. \"I got on at Elm.\"", "beside a bus driver who looks equally lost"],
    ["\"Look at the side of it\"", "joy", "It's {name}'s own face, four feet high, flossing. It's their bus. It had come to find them.", "standing before a bus with a giant photo of themself flossing", { needs: "flossbus" }],
  ], "{name} is home. They've got a hat from a place that isn't on the route."),
  arc("choir", "The choir", "There's a choir in the stairwell. They sing whatever {name} is doing.", "on a staircase filled with a robed choir", [
    ["Do something impressive", "joy", "{name} did a cartwheel. The altos had doubts, and said so, in harmony.", "mid-cartwheel in front of a skeptical choir"],
    ["Do nothing", "calm", "\"Sit-ting,\" they sang, for an hour. It's the most beautiful thing you've ever heard.", "sitting quietly on stairs serenaded by a choir"],
    ["Ask them to go", "bond", "\"Ask-ing us to go,\" they sang. {name} had to hold the banister.", "tearfully addressing a choir in a stairwell"],
  ], "The sopranos know about the midnight cheese. Now so does everyone up to the fourth floor."),
  arc("fourthlight", "The fourth color", "The traffic light on the corner turned a fourth color. {name} was first in line.", "in a car at an intersection under a softly glowing purple traffic light", [
    ["\"Go\"", "fed", "It was the right call. There was a man on the other side with a stopwatch and a sheet cake.", "crossing an intersection toward a man holding a cake and a stopwatch"],
    ["\"Wait\"", "proud", "Everyone behind got out and thanked them. One woman said her whole family had been waiting for somebody to wait.", "being thanked by drivers standing among stopped cars"],
    ["\"Do something else\"", "calm", "{name} got out and lay down on the hood. The light turned green. That was it. That was what it meant.", "lying on the hood of a car beneath a glowing traffic light"],
  ], "{name} is still there. It's a restful color. They've named it Gordon."),
  arc("holdmusic", "On hold", "{name} has been on hold for so long that the music has a second album.", "asleep with a phone to their ear", [
    ["Stay on the line", "bond", "They're second in the queue. The man in front is called Walter. They're going to get dinner when this is over.", "laughing on the phone with a long curly cord"],
    ["Hang up", "sore", "An hour later, the music called back.", "warily answering a ringing phone"],
    ["Sing along", "proud", "There was a pause. \"We've been looking for a vocalist,\" said the recording.", "singing into a telephone with a hand over one ear", { gives: "vocalist" }],
  ], "Somebody finally answered. {name} panicked and put them on hold."),
  arc("escape", "Four minutes", "{name} got shut in an escape room and was out in four minutes. It wasn't an escape room. It was a bank.", "stepping out of a bank vault with arms raised in victory", [
    ["Go back and explain", "bond", "The manager asked how they did it, and wrote it down. He's locked in there himself most Tuesdays.", "sketching a diagram for an impressed bank manager"],
    ["Ask about the record", "proud", "It's theirs. There's a photo on the wall. It's from the security camera, and it's flattering.", "beside a framed security photo of themself at a bank"],
    ["Leave a review", "joy", "Four stars. \"Very realistic. The staff seemed surprised.\"", "typing a review on a phone outside a bank"],
  ], "The bank sent a voucher for a second try. It says to bring a friend, and to call first."),

  // 41-50. The animals have been talking.
  arc("pigeons", "The letter H", "The pigeons in the square stood in the shape of a letter today. It was H. {name} has canceled everything.", "on a bench watching pigeons arranged in the shape of a letter", [
    ["Wait for the rest", "sore", "H. E. L. Then a man walked through with a sandwich, and now we'll never know.", "watching in despair as a man with a sandwich scatters pigeons"],
    ["Ask them outright", "proud", "They thought about it, and then they made {name}. It's a good likeness. It's mostly in the eyes.", "looking at pigeons arranged into a portrait of themself"],
    ["Answer", "bond", "{name} lay down in the shape of an O. Nobody moved for some time. One pigeon had to go and sit in a tree.", "lying curled in a circle on the ground among silent pigeons"],
  ], "It was HI. {name} was in the shower."),
  arc("ducks", "The invoice", "{name} fed the ducks. The ducks have sent an invoice. It's for \"presence.\"", "beside a pond reading an invoice held by a duck", [
    ["Pay it", "fed", "They gave change. It was bread.", "receiving a slice of bread from a duck"],
    ["Dispute it", "sore", "Their lawyer's a heron. He didn't say anything. He stood on one leg until {name} settled.", "across a table from a heron standing on one leg"],
    ["Invoice them back", "proud", "They paid in full by noon, in small bills.", "counting money while ducks look on"],
    ["Mention the goose", "proud", "The whole pond went quiet. The invoice has been withdrawn. One of them bowed.", "as a row of ducks bow deeply", { needs: "goose" }],
  ], "It's gone to collections. There's a swan on the step."),
  arc("realtor", "The cat has a client", "A cat walked in, looked at every room, and walked out. An hour later it came back with a buyer.", "in a living room as a cat gives a tour to a man in a suit", [
    ["Show them around", "joy", "The buyer liked the light. The cat said something low, and he liked it less. It took thirty thousand off.", "watching a cat whisper to a house buyer"],
    ["Say it's not for sale", "sore", "The cat looked at {name} the way you'd look at a chair that had spoken.", "being stared at by an unimpressed cat"],
    ["Put in an offer", "proud", "{name} bought their own home, above asking. The cat called it a competitive market.", "shaking a cat's paw beside a sold sign"],
  ], "It's been listed. \"Charming two-bedroom, with resident.\""),
  arc("squirrel", "Things buried in the yard", "A squirrel has been burying things in the yard. {name} dug one up. It was a smaller squirrel, reading.", "kneeling in a garden over a tiny squirrel reading a book in a burrow", [
    ["Apologize", "calm", "It turned a page.", "whispering an apology to a tiny reading squirrel"],
    ["Put it back", "calm", "{name} patted the ground down gently. A little light went off.", "gently patting soil flat in a garden at dusk"],
    ["Dig up another one", "sore", "This one was on the phone. \"I'll call you back,\" it said. \"It's them.\"", "looking into a burrow at a squirrel holding a tiny telephone"],
  ], "{name} has stopped digging. They keep the music down after nine."),
  arc("whale", "Adult swim", "There's a whale in the public pool. {name} is in charge. They aren't a lifeguard. They'd just been holding the whistle.", "beside a public pool almost entirely filled by a whale", [
    ["\"Blow the whistle\"", "proud", "The whale slowed down. It had been running. {name} can't explain that part.", "blowing a whistle at a sheepish whale"],
    ["\"Let it swim\"", "bond", "It did one length. It took up all the lanes and most of the afternoon. People applauded the turn.", "cheering as a whale turns around in a swimming pool"],
    ["\"Ask for its membership\"", "sore", "It's paid through June. It's {name} who isn't.", "at a pool desk where a whale is showing a membership card"],
  ], "It left at closing time, through the front. It held the door."),
  arc("queen", "The crown", "The bees have made {name} their queen. Nobody asked. There's a crown. It's extremely small.", "wearing a minuscule crown surrounded by respectful bees", [
    ["Accept", "fed", "There's a lot of sitting. People bring you things and tell you about flowers. {name} was made for it.", "lounging on a throne as bees bring honey", { gives: "queen" }],
    ["Decline", "proud", "They hummed about it for an hour, and came back with a longer title.", "refusing a tiny crown from a delegation of bees", { gives: "queen" }],
    ["Ask about the last queen", "sore", "The humming stopped. All of it. At once.", "alone in a sudden silence with hundreds of still bees", { gives: "queen" }],
  ], "The bees are calling it a golden age. To be fair, they call everything that.", { aloneGives: "queen" }),
  arc("horse", "As discussed", "There's a horse in the hallway. It has a note pinned to it. The note says, \"As discussed.\"", "in a narrow hallway face to face with a horse wearing a note", [
    ["Act like you remember", "joy", "\"Right on time,\" said {name}. The horse relaxed. It's gone upstairs and picked a room.", "watching a horse climb the stairs", { gives: "horse" }],
    ["Check your messages", "sore", "It was discussed. Twice. {name} had used the word \"definitely.\"", "scrolling through a phone beside a horse", { gives: "horse" }],
    ["Send it back with a note", "mess", "The note said NOT AS DISCUSSED. An hour later there were two horses.", "in a hallway with two horses", { gives: "horse" }],
  ], "{name} has now discussed it, with the horse. It drives a hard bargain. It has the couch.", { aloneGives: "horse" }),
  arc("crows", "Gifts", "The crows have been bringing {name} gifts. A button. A key. Today, a deed.", "at a windowsill with crows offering a rolled document", [
    ["Read the deed", "proud", "{name} owns part of a bridge. It's the middle part.", "standing proudly in the middle of a bridge with a document", { gives: "bridge" }],
    ["Give them something", "joy", "{name} left out a shiny spoon. By morning there was a nicer spoon, and a look.", "comparing two spoons under the gaze of a crow"],
    ["Try the key", "bond", "It fits your front door. It always has. They've been in. They've been doing the dishes.", "finding crows drying dishes in the kitchen"],
  ], "There's a crow at the window with a pen. It's waiting for a signature."),
  arc("octopus", "Correspondence chess", "{name} plays chess by mail with an octopus. It has eight games going. {name} is losing nine.", "at a desk with many chessboards and a damp letter", [
    ["Resign", "bond", "It won't accept. It's written eight letters. They all say it's having such a nice time.", "reading eight damp letters, touched"],
    ["Cheat", "sore", "{name} moved a knight when it wasn't looking. It's in an aquarium in Norway. It knew.", "sliding a chess piece while glancing over their shoulder"],
    ["Ask it for advice", "joy", "It suggested a move. It was a very good move. It beat it.", "studying a chessboard with a letter in hand, impressed and defeated"],
  ], "It sent a photo of itself with the board, wearing a small medal. There's nobody else in the league."),
  arc("moths", "Alterations", "The moths ate one of {name}'s sweaters and left a better one.", "holding up an exquisite sweater in front of a wardrobe", [
    ["Wear it", "proud", "It fits like it knew them. Inside the collar, very small, it says TRY THE GRAY NEXT.", "wearing a perfect sweater in a mirror as moths look on"],
    ["Leave out the gray", "proud", "It came back as a three-piece suit. There was a bill under the lapel.", "in an immaculate tiny-stitched suit, reading a bill"],
    ["Put out mothballs", "sore", "There was a card on the lamp. \"We thought this was going somewhere.\"", "reading a small card left on a lamp"],
  ], "{name} has a fitting at nine. They've been told to leave the light on."),

  // 51-60. Time.
  arc("tomorrow", "Early edition", "{name} got tomorrow's paper by mistake. The front page is about today's paper being late.", "on a doorstep reading a newspaper with alarm", [
    ["Look for {name}", "proud", "Page four. AREA RESIDENT READS AHEAD.", "pointing at a newspaper article about themself reading that newspaper"],
    ["Check the weather", "sore", "\"You'll see,\" it says.", "looking from a newspaper to the sky"],
    ["Give it back", "sore", "The delivery boy went pale. \"Did you do the crossword?\" he said. {name} had done the crossword. He got on his bike and rode it backward up the street.", "watching a paper boy cycle away in reverse"],
  ], "{name} read the whole thing. Today went fine. They knew when to duck."),
  arc("tuesday", "Tuesday again", "It's Tuesday again. Only {name} has noticed. It wasn't an interesting Tuesday.", "in front of a calendar covered in crossed-out Tuesdays", [
    ["\"Do it perfectly\"", "proud", "They hit every green light and caught the falling cup. At midnight it was Wednesday. {name} would like somebody to know.", "catching a falling teacup without looking"],
    ["\"Do it badly\"", "sore", "They wore a towel to work. Then it was Wednesday.", "arriving at an office in a towel, realizing"],
    ["\"Sleep through it\"", "sore", "{name} got up at midnight. Tuesday had waited.", "waking in the dark to a calendar that still says Tuesday"],
  ], "{name} is on their fourteenth Tuesday. They can play the piano now. They only know the one song, and it's called \"Tuesday.\""),
  arc("future", "From later", "{name}'s future self is at the door. They've come a very long way. They'd like to borrow a cup of sugar.", "opening the door to an older version of themself holding an empty cup", [
    ["Lend it", "joy", "\"You never get this back,\" said the future {name}, and left.", "handing a cup of sugar to an older version of themself"],
    ["Ask what happens", "sore", "They looked down. \"Oh, right,\" they said. \"Those shoes.\" They wouldn't say any more.", "looking nervously at their own shoes beside an older self"],
    ["Say no", "sore", "\"I remember you being like this,\" they said.", "in a doorway with arms folded opposite an older self with arms folded"],
  ], "{name} pretended not to be home. The future {name} pretended to believe it. They've both always been good at that."),
  arc("eight", "How it's going", "{name}'s eight-year-old self has come to see how it's going.", "sitting across a kitchen table from a child version of themself", [
    ["Give them a tour", "bond", "They looked in the freezer for a long time. \"So you could have ice cream whenever,\" they said, \"and you just don't.\"", "with a child version of themself staring into an open freezer"],
    ["Apologize", "bond", "\"For what?\" they said. \"You have keys.\"", "being comforted by a child version of themself holding a ring of keys"],
    ["Ask what they want to do", "joy", "They wanted to go to the store and push the cart. So you went. {name} rode in the front.", "riding in a shopping cart pushed by a child version of themself"],
  ], "They stayed for dinner. They've left a review. It says \"tall.\"", { grown: true }),
  arc("clock", "The clock that wouldn't", "Everybody put their clocks back an hour. One of {name}'s refused.", "facing a stubborn wall clock with folded arms", [
    ["Reason with it", "sore", "\"I'm not wrong,\" it said. \"I'm early.\" The others won't hang near it.", "debating with a wall clock"],
    ["Leave it", "calm", "It's been an hour ahead all week. It's well rested. It's started giving advice.", "taking notes from a relaxed wall clock"],
    ["Use the hour", "proud", "{name} goes into the kitchen and comes out finished with things. Knock first.", "stepping out of a glowing kitchen with everything done", { gives: "hour" }],
  ], "The clock was right. Everybody else has adjusted. There was no announcement."),
  arc("echo", "The canyon", "{name} shouted into a canyon. The echo said something else.", "at the edge of a canyon with hands cupped, puzzled", [
    ["Shout again", "sore", "\"I heard you,\" it said.", "stepping back from a canyon edge, offended"],
    ["Ask it a question", "calm", "It said it would have to get back to them. It got back to them. It said it would have to get back to them.", "waiting on a folding chair at the edge of a canyon"],
    ["Walk away", "bond", "They were halfway to the car. \"Drive safe,\" it called. {name} hadn't said that. So {name} said it.", "turning back toward a canyon at sunset"],
  ], "They talked until dark. {name} did most of the listening. So did the echo."),
  arc("receipt", "Next week's receipt", "{name} found a receipt in their pocket for a submarine. It's dated next week. It's a good price.", "reading a long receipt with raised eyebrows", [
    ["Start saving", "proud", "A man called this morning to ask about ceiling height.", "measuring a living room ceiling with a tape measure", { gives: "submarine" }],
    ["Try to return it", "sore", "The store can't take it back until it's been bought. They were firm about that. They'd clearly had this before.", "at a customer service desk with a receipt"],
    ["Tear it up", "sore", "There was another one in the other pocket. \"Replacement submarine.\"", "pulling a second receipt from a pocket", { gives: "submarine" }],
  ], "It came. {name} signed for it. It's in the reservoir, getting used to things.", { aloneGives: "submarine" }),
  arc("paused", "2:15", "At 2:15 everybody stopped moving, except {name} and one man across the street. He's pretending.", "on a street of frozen people, locking eyes with one man who is not frozen", [
    ["Go over to him", "bond", "\"Is it over?\" he said, without moving his mouth. Neither of them knew. They stood together until it was.", "standing very still beside another man among frozen pedestrians"],
    ["Stop moving too", "sore", "It started right up again. They'd all been waiting for {name}.", "freezing in place as everyone else begins to move"],
    ["Switch everyone's hats", "mess", "At 2:20 it all carried on. The town's been happier since, and nobody can say why.", "swapping hats between frozen pedestrians"],
  ], "{name} used the time to cross the road. People have wanted to cross that road for years."),
  arc("twins", "Not that one", "There are two {name}s this morning. They've both made you breakfast. They both said, \"Not that one.\"", "standing beside an identical copy of themself, each holding breakfast", [
    ["Eat both", "fed", "You finished. They looked at each other. \"That was a test,\" they said, \"and you're very sweet.\"", "two identical copies watching someone finish two breakfasts"],
    ["Ask for proof", "bond", "They both cried at the same commercial. They're both staying till the weekend.", "two identical copies weeping at a television"],
    ["Let them sort it out", "sore", "There's one now. They're very slightly taller, and they say they always were.", "standing beside a doorframe height mark that no longer matches"],
  ], "They split the day. One did the chores and one supervised. They've each told you it was the other way around."),
  arc("meter", "See you yesterday", "A man came to read the meter. On his way out he said, \"See you yesterday.\"", "at the front door watching a meter reader walk away", [
    ["Say \"See you\"", "sore", "He was right. You've just remembered him.", "in a doorway with a dawning look of recognition"],
    ["Check the meter", "proud", "It's running backward. {name} is owed six hundred dollars and a Thursday.", "crouched beside an electricity meter spinning in reverse"],
    ["Follow him", "joy", "He went into the house next door, came out, and walked backward up the path, cheerful as anything. He waved, and then he saw you.", "hiding behind a hedge watching a man walk backward"],
  ], "He left the bill. It's marked \"Thank you for paying.\" {name} looked down. They were holding the money."),

  // 61-70. Geography and physics.
  arc("stair", "One more stair", "There's one more stair than there was yesterday. {name} found it with their foot.", "clinging to a banister and glaring at a staircase", [
    ["Count them", "sore", "Fourteen. Then thirteen. Then the stairs said, \"Do you mind?\"", "counting stairs with a notepad"],
    ["Take it out", "joy", "{name} put it on the curb. There was a line for it within the hour.", "beside a single stair on a curb with people queueing"],
    ["Thank it", "bond", "There are two more now. You can see the sea.", "at the top of a staircase with an impossible ocean view"],
  ], "{name} has stopped using the stairs. The stairs have started taking the elevator."),
  arc("otherroom", "The other room", "{name} found a door behind the wardrobe. It leads to another room. Your mail's in there.", "stepping through a hidden door behind a wardrobe", [
    ["Read the mail", "sore", "It's from the other room. It's been writing for years, about the noise.", "sitting on the floor of a hidden room surrounded by letters"],
    ["Move in", "joy", "It's bigger, and the rent's lower. Mr. Pell has already put a sign up. It says WELCOME, WHOEVER IT IS.", "in a grand hidden room with one laminated sign"],
    ["Close it", "sore", "You pushed the wardrobe back. Something on the other side pushed a wardrobe back too.", "leaning hard against a wardrobe, listening"],
  ], "{name} has rented it to a family. Nobody's ever seen them. They're wonderful tenants."),
  arc("gravity", "The kitchen", "Gravity's off in the kitchen. Just the kitchen. {name} found out while holding soup.", "floating in a kitchen surrounded by drifting globes of soup", [
    ["Eat the soup", "fed", "It took an hour and a net. {name} says it's how soup was always meant to be.", "floating and catching blobs of soup with a net"],
    ["Call someone", "calm", "The man from gravity came at four. He tapped the wall and sucked his teeth. \"Who put this in?\" he said.", "floating beside a repairman tapping a wall"],
    ["Clean the ceiling", "proud", "It's a beautiful ceiling. Nobody's ever told it. The table's up there now.", "scrubbing a ceiling while standing on it upside down"],
  ], "It came back on at six. Everything landed where it should've been all along. The kitchen's never looked better."),
  arc("river", "The river turned around", "The river turned around last night. It came past the house this morning, going the other way, and didn't say anything.", "on a porch watching a river flow the wrong way", [
    ["Follow it", "bond", "It went all the way back to the spring and stood there a minute. Then it turned around and went to the sea. It only needed to check.", "beside a tiny mountain spring at dawn"],
    ["Give it directions", "mess", "{name} pointed. It nodded, as much as a river can, and went left, through the car wash.", "pointing the way for a river entering a car wash"],
    ["Put up a sign", "joy", "ONE WAY, it says. The river's on the porch, reading it.", "beside a river that has pooled on a porch in front of a sign"],
  ], "It was back by evening. It had forgotten something. It was a boat."),
  arc("nation", "The yard", "{name}'s yard has declared independence. It has a flag. It's one of your dish towels.", "at the edge of a lawn flying a dish towel flag", [
    ["Recognize it", "proud", "There was a signing, and a short, damp anthem. {name} is the ambassador. They can't go in the yard.", "signing a treaty at a tiny table on a lawn", { gives: "ambassador" }],
    ["Invade", "mess", "{name} crossed the border at dawn with a rake. The yard surrendered at once and asked what was for lunch.", "charging onto a lawn at sunrise with a rake"],
    ["Turn off the hose", "sore", "It held out for twelve days. It's a proud desert nation now.", "looking over a fence at a tiny dignified desert"],
  ], "The yard's in talks to merge with the neighbor's yard. You can hear the sprinklers at night."),
  arc("hole", "Is it there yet", "A hole opened up in the driveway. {name} called down it. Somebody called back, \"Is it there yet?\"", "leaning over a deep hole in a driveway", [
    ["\"Is what here yet?\"", "sore", "\"Never mind,\" said the voice. There was the sound of something very large being wheeled away.", "backing slowly away from a hole in a driveway"],
    ["Lower a sandwich", "bond", "The plate came back up washed, with a thank-you note. The handwriting's enormous.", "pulling a clean plate up from a hole on a rope"],
    ["Put a rug over it", "calm", "\"Oh, that's much better,\" said the voice. \"It was the draft.\"", "laying a rug over a hole in a driveway"],
  ], "The hole closed up. There's a doorbell there now. Nobody's brave enough."),
  arc("cloud", "Passenger", "A cloud came down and got into the passenger seat. {name} has somewhere to be.", "in a car with a small cloud in the passenger seat", [
    ["Drive", "joy", "They used the carpool lane. An officer looked in, wrote something down, and then wrote it again, smaller.", "driving in a carpool lane beside a cloud in a seat belt"],
    ["Ask it to get out", "sore", "It rained. Not much. Only on the radio.", "in a car with a small cloud raining on the dashboard"],
    ["Turn the heat on", "bond", "It had the time of its life. It's a warm front now. It's gone to tell everybody.", "waving goodbye to a glowing cloud floating out of a sunroof"],
  ], "The cloud drove. {name} won't say how it went. The cloud's been asked back."),
  arc("mountain", "It's visiting", "There's a mountain out back that wasn't there on Friday. {name} says it's probably just visiting.", "in a back yard dwarfed by an enormous mountain", [
    ["Climb it", "tired", "There's a guest book at the top. The last entry's from the mountain. \"Lovely people,\" it says. \"Thin walls.\"", "at a mountain summit signing a guest book"],
    ["Offer it something", "bond", "It had a tea. The cup's still up there. You can see it from the highway.", "holding out a teacup to a mountain"],
    ["Ask how long it's staying", "sore", "It didn't want to be a bother. It was gone by morning. It had raked.", "in an empty, freshly raked yard at sunrise"],
  ], "Its parents came to collect it. The whole county leaned."),
  arc("street", "{name} Street", "The map shows a street called {name}. It isn't on any other map. It's a dead end, but a nice one.", "studying a paper map under a street lamp", [
    ["Go there", "sore", "There's one house, with the lights on. Through the window you can see the two of you, looking at a map.", "outside a lit window looking in at themself"],
    ["Ask the city to widen it", "sore", "There's a cinema on it now, and traffic. {name} feels they've lost touch with who they were.", "on a busy street sign corner looking nostalgic"],
    ["Tell nobody", "bond", "Somebody's already left a review. \"Quiet. Hard to find. Listens.\"", "smiling at a phone on a quiet lamplit street"],
  ], "{name} took a wrong turn and ended up on themself. They've asked for a minute."),
  arc("compass", "North", "{name}'s compass has stopped pointing north. It points at {other}.", "holding a compass and looking up slowly", [
    ["Follow it", "bond", "It led straight to {other}, who was standing in the road with a compass. It was pointing at {name}.", "facing a friend in the road, both holding compasses"],
    ["Tell {other}", "joy", "{other} is trying to be normal about it. A great many geese have landed at their house.", "beside a friend whose roof is covered in geese"],
    ["Give it a shake", "sore", "It spun, and stopped, and pointed at {other} harder.", "shaking a compass with growing irritation"],
  ], "Three ships have come in outside {other}'s place. The captains are being very polite about it."),

  // 71-80. Further out.
  arc("twooclock", "The two o'clock", "A spaceship landed on the lawn. A door opened. A voice asked whether this was the two o'clock.", "on a lawn in front of a flying saucer checking a wristwatch", [
    ["\"Yes\"", "sore", "They've come in and sat down. They brought their own magazines. {name} is in the kitchen, wondering what a two o'clock is.", "peeking at polite aliens reading magazines in a living room"],
    ["\"No\"", "sore", "There was a long silence. \"Which two o'clock is it?\" said the voice.", "standing on a lawn as an alien checks a very complicated watch"],
    ["Offer them a seat", "joy", "They asked how much for the couch. They were asking the couch.", "watching an alien speak respectfully to a couch"],
  ], "{name} moved them to Thursday. They were early. They'd parked on the Hendersons."),
  arc("abducted", "Home by six", "{name} was taken by aliens last night and brought back at six. There's a sticker on their shirt. It says I WAS GREAT TODAY.", "on a doorstep at dawn wearing a gold star sticker, dazed", [
    ["Ask what happened", "calm", "\"They mostly wanted to know about coupons,\" said {name}.", "explaining something earnestly over breakfast"],
    ["Check their bag for a note", "proud", "There's a report. \"A pleasure to have. Shares well. Talks a lot about soup.\"", "holding a glowing report card"],
    ["Send a thank-you card", "bond", "It's on a refrigerator nine light-years away. On a clear night you can almost read it.", "on a rooftop looking at the stars through a telescope"],
  ], "They came back for {name}'s lunchbox. They were mortified."),
  arc("satellite", "Candids", "A satellite has been taking pictures of {name}. They're good. There's a calendar.", "flipping through a calendar of aerial photos of themself", [
    ["Buy one", "proud", "July is {name} taking out the bins. They've never looked so free.", "gazing at a calendar photo of themself taking out the bins"],
    ["Pose for it", "sore", "It asked them to stop. It liked the natural ones.", "posing glamorously on a roof for the sky"],
    ["Wave", "bond", "It went all the way around the planet and waved back. It took ninety minutes. {name} waited.", "sitting on a roof looking up hopefully at a passing satellite"],
  ], "They've moved it to weather. It still has a picture of {name} up."),
  arc("moon", "Covering for the moon", "The moon called in sick. They've asked {name} to cover.", "on a rooftop at dusk holding a large lamp", [
    ["Do it", "proud", "{name} stood on the roof with a lamp from nine to six. The tide came up to see who it was.", "on a roof holding up a lamp as the sea laps at the house", { gives: "moon" }],
    ["Call the moon", "sore", "It didn't sound sick. There was music.", "on the phone looking suspiciously at an empty night sky"],
    ["Suggest {other}", "joy", "{other} was up there all night. The wolves had notes.", "watching a friend with a lamp on a roof being critiqued by wolves"],
  ], "{name} overslept. Nobody could see well enough to complain."),
  arc("planet", "Planet {name}", "They've found a new planet and named it after {name}. It's \"mostly gas, and further away than it looks.\"", "beside a telescope and a photo of a lumpy planet", [
    ["Be flattered", "proud", "It has a ring. It's faint, but it's there. {name} has told everyone.", "proudly showing strangers a photo of a planet with a faint ring"],
    ["Appeal", "sore", "They've looked into it. It's been changed from \"planet\" to \"incident.\"", "arguing with astronomers at a whiteboard"],
    ["Write to it", "bond", "For weeks there was nothing. Then a drawing came back. It's a hand, waving. It has too many fingers, and it means every one.", "holding a strange glowing drawing of a many-fingered hand"],
  ], "It's drifting. The scientists say that's normal, and asked if everything's all right at home."),
  arc("rocket", "In the shed", "{name} has built a rocket in the shed. It's made of everything you've been looking for.", "beside a homemade rocket built of household objects", [
    ["Launch it", "proud", "It went up beautifully. It's in orbit, with your good scissors.", "watching a homemade rocket rise from a back yard"],
    ["Ask for your things back", "sore", "{name} took out the colander. The rocket sat down slowly, like a man hearing news.", "holding a colander beside a sagging rocket"],
    ["Get in", "bond", "Eleven seconds, and then a field. \"Space,\" said {name}. A cow looked at the two of you and let you have it.", "climbing out of a crashed rocket in a field beside a cow"],
  ], "It left without anybody. It's sent for its things."),
  arc("summit", "Somebody who isn't involved", "Every leader in the world is in an argument. They wanted somebody who isn't involved. {name}'s number was on a napkin.", "in a kitchen holding a red telephone", [
    ["\"Take the call\"", "fed", "{name} listened for an hour and then said, \"Has everybody eaten?\" They hadn't. It's over.", "at the head of a summit table handing out sandwiches", { gives: "peace" }],
    ["\"Put them on hold\"", "joy", "It was a good song. By the second verse several of them were humming. There's a treaty.", "holding a phone to a radio while world leaders sway", { gives: "peace" }],
    ["\"Let them finish\"", "bond", "\"Are you done?\" said {name}, kindly. Nobody had asked them that since they were small.", "sitting patiently at a summit table as leaders look at their shoes", { gives: "peace" }],
  ], "{name} let it go to voicemail. The voicemail resolved it.", { aloneGives: "peace" }),
  arc("box", "The box", "{name} has invented a box. When you open it, everybody in the room remembers where they left their keys.", "holding a small glowing box in a workshop", [
    ["Sell it", "sore", "Four locksmiths came by. They were very polite. They'd let themselves in.", "in a living room with four locksmiths already seated"],
    ["Open it all the way", "bond", "Everyone remembered everything. It was quiet for a while. A man went outside and called his brother.", "in a softly lit room where everyone is lost in thought around an open box"],
    ["Put it somewhere safe", "sore", "It's gone.", "turning a house upside down looking for something"],
  ], "{name} is working on one for glasses. They can't see where they've put it."),
  arc("king", "The quiz", "A country you've never heard of has sent for its king. It's {name}. They'd done a quiz online. They'd gotten \"king.\"", "on a doorstep before a kneeling delegation, holding a phone", [
    ["Go", "proud", "The throne's a folding chair. The national dish is toast. Nobody there had thought of butter. {name} had thought of butter.", "on a folding chair throne presenting butter to amazed citizens", { gives: "king" }],
    ["Take the quiz again", "sore", "This time they got \"breadstick.\" Somewhere, a flag's being redrawn.", "looking at a phone as a flag is changed behind them"],
    ["Send {other}", "sore", "{other} has been gone a week. There's a stamp with their face on it. They look like they've stopped missing you.", "holding a postage stamp with a friend's regal portrait"],
  ], "{name} is ruling remotely. They unmuted once."),
  arc("dryer", "The dryer", "There's a hole in space in the back of the dryer. It's where the socks go. Today a man came out, wearing all of them.", "in a laundry room as a man covered in socks climbs out of a dryer", [
    ["Ask for them back", "bond", "He took them off one at a time. It was forty minutes. He said goodbye to each of them by name.", "receiving socks one by one from a tearful man"],
    ["Ask where he's from", "calm", "\"Cottons, sixty,\" he said. He looked out of the window at the weather for a long time.", "with a man in socks gazing out of a window in wonder"],
    ["Send him home", "bond", "{name} gave him a dryer sheet for the trip. He held it like a ticket.", "waving goodbye to a man climbing into a dryer holding a dryer sheet"],
  ], "{name} climbed in to look. They came out in Lisbon. They folded what was in there, to be polite, and climbed back."),

  // 81-90. Things that aren't things.
  arc("monday", "Monday's at the door", "Monday's at the door, in person. He's a short man with a folder. He'd like to know what he ever did to {name}.", "at the front door facing a small tired man with a folder", [
    ["Let him in", "bond", "He ate one biscuit, standing up. Nobody had ever told him he could sit.", "offering a chair to a small weary man holding a biscuit"],
    ["Show him the list", "sore", "He read it all. \"That was Wednesday,\" he said, about the fourth one, and he was right.", "across a table from a small man reading a long list"],
    ["Hide", "sore", "He left. A week later he was back. That's more or less all he does.", "hiding under a window while a small man knocks"],
  ], "{name} told him they were fine with him. He's been telling everybody."),
  arc("silence", "The silence", "There was an awkward silence on Tuesday, and it hasn't left. It's on the couch. It's about six foot two.", "on a couch beside a large, shy, invisible weight denting the cushions", [
    ["Talk to it", "joy", "It got smaller. By the story about the bus it was the size of a cat.", "chatting happily to a cat-sized dent in a cushion"],
    ["Sit with it", "bond", "After an hour it wasn't awkward. It was only tall.", "sitting peacefully beside a tall empty space on a couch"],
    ["Introduce it to {other}", "calm", "They've gone for a walk. Nobody's said anything. They're getting on very well.", "watching a friend stroll beside an empty space"],
  ], "It left with the guests. It had been somebody else's."),
  arc("idea", "The idea got out", "{name} had an idea and it got away from them. It's in the walls. You can hear it at night, having more.", "with an ear pressed to a wall and a glow behind the plaster", [
    ["Catch it", "sore", "They got it in a jar. It was \"bigger spoons.\" They let it go.", "peering sadly at a tiny glow in a jar"],
    ["Feed it", "sore", "It's the size of a pony. It has investors. It's asked {name} to step back from the day-to-day.", "in a boardroom being dismissed by a glowing pony-sized blob in a tie"],
    ["Open a window", "mess", "By morning the whole street had had it. They all think they were first.", "at an open window as neighbors all shout eureka"],
  ], "It's a restaurant now. {name} can't get a table."),
  arc("luck", "Somebody else's luck", "It turns out {name} has been using somebody else's luck. She's at the door. She has a wet coat, a parking ticket, and one shoe.", "at the front door facing a drenched woman with one shoe", [
    ["Give it back", "sore", "She thanked them, stepped outside, and found forty dollars. It was {name}'s forty dollars.", "watching a woman happily find money on a doorstep"],
    ["Share it", "bond", "They have it on alternate days. On the off days {name} gets rained on, but it's nearly always funny.", "under a tiny rain cloud laughing with a woman in sunshine"],
    ["Flip a coin for it", "sore", "{name} won. Of course they did. They both looked at the coin.", "with a woman, both staring wearily at a flipped coin"],
  ], "She's taken it back. {name} has stepped in something. They've gone back to look, and stepped in it again."),
  arc("seven", "The number seven", "The number seven has gone missing. {name} was the last one seen with it.", "under a lamp being questioned about a missing number", [
    ["Check their pockets", "joy", "Lint, a key, and most of a four.", "emptying pockets onto a table including part of a number four"],
    ["Go without", "calm", "It's fine. The week's shorter. Nobody's asked which day.", "beside a calendar with a gap in every row"],
    ["Look for it", "bond", "It was hiding behind a six. It's heard what people say it did to nine. It says there was more to it than that.", "crouching to comfort a number seven hiding behind a six"],
  ], "It came home by itself, at {name}'s usual bedtime, whatever you'd call it."),
  arc("narrator", "The voice", "Somebody has been describing everything {name} does. {name} has just noticed. {name} has looked up.", "looking directly up at the viewer with suspicion", [
    ["Carry on", "joy", "{name} nodded slowly. {name} sat down, the way it had been described. {name} is fine with this.", "sitting down very deliberately while looking up"],
    ["Stop describing", "calm", "(Nothing was said about this.)", "enjoying a moment alone with the curtains drawn"],
    ["Ask what they'd like", "bond", "\"Say I was tall,\" said {name}. {name} was tall.", "standing impossibly tall in a doorway, delighted"],
  ], "{name} did something very brave today. It wasn't written down. They've asked that this be noted."),
  arc("blue", "The last of the blue", "The color blue has been discontinued. {name} got the last of it.", "carrying a small glowing tin of blue paint through a gray city", [
    ["Do the sky", "proud", "There was enough for the middle. It's very tasteful. Around the edges it says COMING SOON.", "on a tall ladder painting a patch of gray sky blue"],
    ["Save it", "bond", "It's in the fridge, behind the mustard. People come by and just stand there.", "beside an open refrigerator glowing blue as visitors gaze in"],
    ["Take it back", "sore", "\"We do have teal,\" said the woman at the counter. She'd clearly said it before.", "at a paint shop counter being offered another tin"],
  ], "{name} spilled it on the cat. The cat's booked through spring."),
  arc("internet", "The end of the internet", "{name} got to the end of the internet. There's a door, a coat hook, and a man who says they close at five.", "in a small quiet lobby with one door and an old attendant", [
    ["Have a look around", "bond", "There's a room of everything people were going to post and didn't. It's the best part.", "in a vast quiet archive of glowing unsent letters"],
    ["Ask for the manager", "sore", "\"It's only me,\" he said. \"It's only ever been me. I'm so tired.\"", "comforting an exhausted old man at a small desk"],
    ["Turn off the lights", "calm", "They were off for ten seconds. All over the world, people looked up and saw their kitchens.", "with a hand on a light switch in a dark room"],
  ], "{name} was the last one out. They've been given a mug."),
  arc("furniture", "The furniture speaks", "{name} sneezed, and now they can understand furniture. The furniture's had years to prepare.", "in a living room where all the furniture faces them", [
    ["Let it talk", "sore", "The chair went first. It had a diagram. It was titled \"The Flop.\"", "being shown a diagram by an armchair"],
    ["Ask the bed", "sore", "\"What's said here stays here,\" said the bed. The pillow coughed.", "standing beside a tactful bed"],
    ["Sneeze again", "joy", "Now it's only doors. \"Open, closed,\" said the front door. \"Open, closed. And you ask how my day was.\"", "having a heart to heart with a front door"],
  ], "It's worn off. {name} still says goodnight to the lamp. The lamp still says nothing, but differently."),
  arc("concept", "Window six", "There was a mix-up at the license office. {name} is now, legally, a concept.", "at a government counter looking slightly transparent", [
    ["Get it fixed", "sore", "The woman at window six squinted. \"I understand you,\" she said, \"but I don't see you.\"", "waving at a clerk who looks straight through them"],
    ["Enjoy it", "proud", "They were taught in a school today. One child disagreed with them.", "written on a classroom chalkboard as a child raises a hand", { gives: "concept" }],
    ["Ask what kind", "calm", "\"Mid-size,\" she said. \"You'll do very well in the suburbs.\"", "receiving a stamped form at a government window", { gives: "concept" }],
  ], "{name} was applied to a small business in Dayton. Early results are mixed.", { aloneGives: "concept" }),

  // 91-100. All of it.
  arc("wall", "The fourth wall", "The front wall came off the living room this morning. There are seats out there, row after row. Somebody unwrapped a candy.", "in a living room open like a stage to a dark theater audience", [
    ["Ignore them", "joy", "{name} buttered some toast. There was a gasp.", "buttering toast under a spotlight before a rapt audience"],
    ["Give a speech", "proud", "\"I've always liked this lamp,\" said {name}. There wasn't a dry eye. The lamp has an agent now.", "gesturing at a lamp before a weeping audience"],
    ["Put the wall back", "bond", "There was booing, then a sigh, then coats. One person stayed. It's been very nice, actually.", "having tea with a single audience member left in a theater"],
    ["Find out who stayed", "bond", "It was Phil.", "embracing an ordinary man in the front row of an empty theater", { needs: "phil" }],
  ], "They've extended the run."),
  arc("update", "Now or later", "The universe has an update. {name} was asked whether now was a good time.", "in a field beneath a giant loading bar in the sky", [
    ["\"Now\"", "sore", "It took four minutes. Everything's the same, except elbows.", "examining their own elbows with concern"],
    ["Read what's new", "calm", "\"Minor fixes. Removed one ocean. Thursdays should now be smoother.\"", "reading a very long scroll of notes under the stars"],
    ["\"Later\"", "mess", "They've pressed it for eleven days. The birds have started to skip.", "watching birds glitch across the sky"],
  ], "It updated overnight. Nobody's lost anything important. There used to be a word for a door that's sideways."),
  arc("auditor", "Out by one", "A woman has come about the universe. It's out by one. She's checked everywhere else.", "at the front door with a severe woman holding an enormous ledger", [
    ["Let her look", "calm", "She found it under the couch. It was just a one. She put it in her purse. Everybody everywhere stood up a little straighter.", "watching an auditor lift a couch to find a glowing number one"],
    ["Offer her a button", "proud", "She held it up to the light and said it would do. Try not to lean on anything west of Denver.", "handing a small button to an auditor"],
    ["Ask what happens if she can't find it", "sore", "\"We round down,\" she said, and looked at {name}.", "being measured by the gaze of an auditor with a pencil"],
  ], "{name} signed for it. It balances. A few of the stars have been moved over, so it looks natural."),
  arc("souptown", "The soup", "{name} left some soup out, and it's developed. There's a town. It has a newspaper.", "peering into a pot of soup containing a tiny lit town", [
    ["Read the paper", "sore", "The front page is about a face in the sky. The editorial thinks it looks hungry.", "reading a microscopic newspaper with a magnifying glass over a soup pot"],
    ["Give them some salt", "bond", "They've made it a holiday. The whole town came out in tiny coats.", "sprinkling salt over a tiny town celebrating in the snow"],
    ["Introduce yourselves", "fed", "There was panic, then a committee, then a very small casserole.", "receiving a thimble-sized casserole from a town in a soup pot"],
    ["Show them the clipping", "sore", "{name} held it over the pot. AREA RESIDENT HAD SOUP. It's gone very quiet down there.", "holding a newspaper clipping over a pot as tiny lights go out", { needs: "famous" }],
  ], "They've launched something. It landed on the spoon rest. There's a flag."),
  arc("dream", "Everybody's dream", "Last night everyone in the world had the same dream. It was about {name}. They were parking.", "stepping out of a perfectly parked car as strangers stare in awe", [
    ["Ask how it went", "proud", "\"First try,\" said a stranger, and couldn't go on.", "comforting a stranger overcome with emotion on a sidewalk"],
    ["Go out", "bond", "People stood back. A man offered {name} a space, with both hands.", "being offered a parking space by a reverent crowd"],
    ["Go back to sleep", "sore", "The sequel came out at dawn. People are saying it loses something in the reversing.", "asleep in bed while the world watches, dissatisfied"],
  ], "{name} is the only one who didn't have it. People start to tell them, and then just hold their arm."),
  arc("closetman", "The same closet", "Every door {name} opens today leads to the same closet. They don't know the closet. There's a man in it who's had enough.", "opening a door onto a small closet with an irritated man inside", [
    ["Get in", "fed", "He moved over. He'd already cut the sandwich in half.", "sharing a sandwich with a man in a cramped closet"],
    ["Stop opening doors", "sore", "He knocked.", "backing away from a door that is being knocked on from inside"],
    ["Open one really fast", "joy", "They almost got the beach. They got some sand, part of a gull, and him.", "flinging open a door to a closet with sand pouring out"],
  ], "{name} gave up and used the window. \"Oh, come on,\" he said."),
  arc("salesman", "The rest of time", "A man's going door to door, selling the rest of time. It's in a suitcase. He says {name} is the first person to be in.", "at the front door with a salesman holding a glowing suitcase", [
    ["Look inside", "calm", "It hummed. \"There's a lot of Sundays in there,\" he said. \"People never ask about the Sundays.\"", "bathed in golden light from an open suitcase"],
    ["Haggle", "proud", "{name} got him down to a stapler. They own all of it. They haven't decided what to do with the middle.", "trading a stapler for a glowing suitcase", { gives: "time" }],
    ["Buy a little", "bond", "They got ten minutes. You sat on the step with it. It was a really good ten minutes.", "sitting on a doorstep in golden evening light"],
  ], "{name} said they'd think about it. \"Take all the time you want,\" he said, and then he heard himself."),
  arc("giant", "The larger {name}", "There's a much larger {name} behind the hills. Whatever {name} does, they do too, four seconds later.", "in a field with an enormous version of themself rising beyond the hills", [
    ["Wave", "joy", "One. Two. Three. Four. Then the wave. Three towns lost their hats.", "waving as a colossal copy waves beyond the hills and hats fly"],
    ["Sit down very gently", "proud", "{name} gave everybody plenty of warning. The coast's about the same.", "lowering themself onto a chair with extreme care"],
    ["Look behind you", "sore", "There's a very small {name} on the windowsill. They're looking behind them.", "turning to find a tiny version of themself on a windowsill"],
  ], "{name} went to bed early, for everyone's sake. The snoring's been classed as weather."),
  arc("ended", "4:10", "Everything ended at 4:10 this afternoon. All of it. There was a short gap. It's back, and only {name} has a stamp on their hand.", "in an ordinary street looking at a glowing stamp on the back of their hand", [
    ["Ask what the stamp's for", "calm", "\"So I could get back in,\" said {name}, as if you were the strange one.", "showing a hand stamp with total confidence"],
    ["Ask what the gap was like", "calm", "\"Carpeted,\" said {name}.", "standing in an endless quiet carpeted void"],
    ["Look for what's different", "sore", "One thing is. Nobody's found it. The leading theory is spoons.", "examining a spoon very closely under a lamp"],
    ["Check on Denise", "bond", "She's exactly where she was. She has a stamp too.", "kneeling beside a traffic cone with a glowing stamp on it", { needs: "denise" }],
  ], "{name} had gone back for their coat. It nearly started again without them."),
  arc("nothing", "Nothing", "Nothing is happening. {name} has checked. There's no goose. There's nobody at the door. It's the strangest thing that's ever gone on here.", "standing in a completely ordinary room, deeply unsettled", [
    ["Enjoy it", "bond", "You sat on the step together. The light went gold, and then gray. A car went by, and it was only a car.", "sitting on a front step at dusk watching an ordinary street", { gives: "hundred" }],
    ["Get suspicious", "sore", "{name} looked behind the couch. There was the back of the couch. They had to sit down.", "peering behind a couch at nothing whatsoever", { gives: "hundred" }],
    ["Make some soup", "fed", "It was hot. {name} says it might be the best one. They've called the paper.", "at a stove with a steaming bowl, on the phone to a newspaper", { gives: "hundred" }],
  ], "{name} had a completely ordinary day. They've told everyone. Nobody believes them.", { aloneGives: "hundred" }),
];

export const LADDER: Arc[] = RUNGS.map((row, index) => ({ ...row, rung: index + 1 }));

export const LADDER_FACTS: Record<string, string> = {
  flossbus: "Is on the side of a bus. It's about floss.",
  admiral: "Is an admiral, by phone.",
  snowman: "Has a snowman. He borrows things.",
  museum: "Has a museum. It's four dollars.",
  understudy: "Has an understudy. She's very good.",
  bookclub: "Is in a book club. There's a door.",
  weather: "Is responsible for the weather, mostly.",
  vocalist: "Is the singer in some hold music.",
  queen: "Is queen of some bees.",
  horse: "Has a horse, as discussed.",
  bridge: "Owns part of a bridge. It's the middle part.",
  hour: "Has an extra hour. It's in the kitchen.",
  submarine: "Has a submarine, or is about to.",
  ambassador: "Is ambassador to the yard.",
  moon: "Has covered for the moon.",
  peace: "Sorted it out. All of it. With sandwiches.",
  king: "Is king somewhere. They brought butter.",
  concept: "Is, legally, a concept.",
  time: "Owns the rest of time. It cost a stapler.",
  hundred: "Got through all one hundred, and then had soup.",
};
