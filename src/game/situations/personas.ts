import type { PersonaId } from "../personas";
import { arc } from "./build";
import type { Arc } from "./types";

/** Things that could only happen to one kind of person. */
const BY_TYPE: Record<PersonaId, Arc[]> = {
  street: [
    arc("s-cousins", "{name} knows a guy", "The faucet's broken. {name} made one call. There are fourteen cousins in the kitchen. One of them's a plumber. Nobody's sure which.", "in a kitchen packed with cheerful cousins around a dripping faucet", [
      ["Ask who's the plumber", "joy", "Everyone looked at Andre. Andre's a cellist. The faucet's fixed, and it's never sounded better.", "beside a cellist proudly fixing a faucet"],
      ["Feed everybody", "fed", "There were fourteen when you started cooking. Forty sat down. Somebody's grandmother fixed the faucet on her way past, with a spoon.", "at an enormous crowded family dinner table"],
      ["Try to pay them", "bond", "Nobody would take a dollar. You owe the family one favor. They showed you the book. It goes back a long way.", "being shown a thick ledger by a smiling family", { gives: "favor" }],
    ], "The faucet works. The roof works. There's a deck now."),
    arc("s-stoop", "The front steps", "{name} sits on the front steps and nods at people. The city says it's the best-run block in the state. They've sent someone to find out why.", "on front steps nodding at passersby while an official takes notes", [
      ["Ask how they do it", "proud", "\"I know everybody's mother,\" said {name}.", "on a stoop with neighbors of all ages stopping to say hello"],
      ["Let the city copy it", "joy", "There's a consultant on every stoop now. None of them know anybody. A man with a lanyard nodded at a mailbox.", "watching a consultant in a lanyard nod awkwardly at a mailbox"],
      ["Take over for an hour", "bond", "You nodded at twelve people. Ten of them went inside to ask {name} if you were all right.", "in a doorway reassuring a line of concerned neighbors"],
    ], "{name} went in for ten minutes to eat. The block sent somebody up to check."),
    arc("s-barber", "The barbershop", "{name}'s barbershop settles arguments. This morning two surgeons came in with an X-ray.", "in a barber's chair as two surgeons hold up an X-ray", [
      ["Hear them out", "proud", "\"That's upside down,\" said {name}, from under the towel. It was upside down.", "pointing at an upside-down X-ray from under a hot towel"],
      ["Put it to a vote", "joy", "Six to two, for the left knee. The surgeons thanked everybody and tipped.", "in a barbershop where everyone has a hand raised"],
      ["Change the subject", "fed", "They're on sandwiches now. The surgeons have been here four hours. Someone called the hospital to say they're having a nice time.", "in a barbershop deep in debate with surgeons eating sandwiches"],
    ], "They've been asked to look at a bridge."),
    arc("s-store", "The usual", "The corner store is out of {name}'s usual. It's never happened before. The owner came out from the back to say it in person.", "at a corner store counter as the owner removes his hat", [
      ["\"It's all right\"", "bond", "\"It isn't,\" he said. He's closed for the week, to think.", "outside a corner store with a handwritten apology in the window"],
      ["Order something else", "sore", "The cat got up. In all these years, nobody's seen that cat get up.", "being stared at by a store cat standing on a counter"],
      ["Try the other store", "bond", "{name} was back in six minutes. Nobody said a word. He'd already found one.", "sheepishly walking back into a corner store"],
    ], "By dinnertime the whole block had dropped one off. There's some in the fridge, the freezer, and the bath."),
    arc("s-trade", "Trading up", "{name} took a broken fan to the flea market this morning. It's noon. They've traded up to a bus.", "at a flea market leaning on a city bus, holding keys", [
      ["Keep trading", "proud", "They traded the bus for a building, and the building for a fan. This one works. It's a great fan.", "enjoying the breeze from an excellent fan"],
      ["Keep the bus", "bond", "It runs a route now. It goes past everybody's job, and it waits while they get their coffee.", "driving a bus full of happy neighbors holding coffee"],
      ["Get the fan back", "sore", "The man with the fan won't sell. It's all he's got left. He used to have a bus.", "with a sad man hugging a broken fan"],
    ], "{name} came home with two keys and a handshake. They'll explain when it goes through."),
  ],
  fancy: [
    arc("f-water", "A touch eager", "{name} sent back the tap water. They found it \"a touch eager.\"", "at a restaurant table examining a glass of water against the light", [
      ["Apologize to the waiter", "bond", "\"No,\" said the waiter, and he sat down. \"I've thought so for years.\"", "listening to a waiter who has sat down and put his face in his hands"],
      ["Order another one", "joy", "It was the same water in a taller glass. {name} closed their eyes. \"There it is,\" they said.", "blissfully sipping water from a very tall glass"],
      ["Drink yours", "sore", "You finished it. {name} watched the way you'd watch somebody eat a candle.", "watching someone drink with deep concern"],
    ], "The restaurant's hired a man to introduce the water."),
    arc("f-opera", "The opera", "{name} took you to the opera. It's in its fifth hour. You're fairly sure this is a parking garage.", "in evening wear with opera glasses in a parking garage", [
      ["\"Say something\"", "sore", "\"Shh,\" said the whole level.", "shushing in a parking garage as parked cars flash their lights"],
      ["\"Clap\"", "joy", "A car alarm came back out for an encore.", "giving a standing ovation to a car with its alarm flashing"],
      ["\"Leave quietly\"", "calm", "The man at the barrier asked what you'd thought. You said it was long. He validated you.", "at a parking barrier with an understanding attendant"],
    ], "{name} has written a review. \"A daring use of level two.\""),
    arc("f-butler", "Staff", "{name} has hired a butler. The butler has hired a butler. There are five of them now, and nobody's made any tea.", "in a living room with five butlers standing in a row", [
      ["Ask for tea", "sore", "It went down the line. An hour later a very small butler asked whether you'd meant today.", "being addressed by a very small butler at the end of a line of butlers"],
      ["Make it yourself", "bond", "Two of them wept. One asked if he could watch.", "making tea as five butlers look on in wonder"],
      ["Let them go", "joy", "They announced each other's departures. It took until evening.", "at a front door as butlers formally announce one another"],
    ], "{name} has moved out, to give them room."),
    arc("f-window", "The new painting", "{name} bought a painting for twelve hundred dollars. It's a window.", "admiring a window frame leaning on a wall, wine glass in hand", [
      ["Point that out", "sore", "\"A man walks through it every morning,\" said {name}, \"and all you've noticed is the frame.\"", "patiently explaining a window to a skeptic"],
      ["Hang it up", "proud", "There's a hole in the wall and a superb view of the pantry. Visitors have been moved by the tins.", "beside a hung window looking into a pantry with admiring guests"],
      ["Open it", "mess", "An art critic had been standing outside, leaning. He's in the living room now. He's calling it immersive.", "looking down at an art critic who has fallen through a window"],
    ], "It rained in the painting today. {name} has never been so moved, or so wet."),
    arc("f-soup", "How they say it", "{name} has a new way of pronouncing \"soup.\" People have started apologizing to them.", "at a restaurant mid-word as nearby diners bow their heads", [
      ["Ask them to say it normally", "sore", "\"I am,\" said {name}, very gently, as though you'd just told them about your childhood.", "laying a consoling hand on someone's arm across a table"],
      ["Say it their way", "proud", "The chef came out. He'd waited thirty years to hear somebody say it. You've both been given a key.", "receiving a golden key from a tearful chef"],
      ["Order the salad", "sore", "There's a way to say that too. You didn't say it that way.", "wincing politely behind a menu"],
    ], "The dictionary called. They'd like {name} to come in and have a look around."),
  ],
  dim: [
    arc("d-lock", "Locked out", "{name} is locked out of the car. They've been at the window with a coat hanger for an hour. You're in the car.", "working at a car window with a coat hanger while someone sits calmly inside", [
      ["Unlock the door", "joy", "\"Not now,\" said {name} through the glass. \"I've nearly got it.\"", "waving away help through a car window, tongue out in concentration"],
      ["Cheer them on", "bond", "They got it. They pulled you out and hugged you. \"I wasn't going to leave you in there,\" they said.", "hugging a passenger beside an open car door"],
      ["Get out and help", "joy", "You got out. The door locked. {name} says it's much better with two.", "two people outside a locked car, one delighted"],
    ], "{name} called a locksmith. He's got a coat hanger too. He's seen you. He hasn't mentioned it."),
    arc("d-quiz", "The quiz show", "{name} is on a quiz show. They've gotten every question wrong, and they're winning.", "beaming at a quiz show podium with a huge score", [
      ["\"Go for the last one\"", "proud", "{name} asked if the host could use it in a sentence. He did. The answer was in the sentence.", "raising both fists as a quiz host drops his cards"],
      ["\"Phone a friend\"", "bond", "They phoned you. They didn't want the answer. They wanted to tell you they were on a quiz show.", "on a quiz show stage happily chatting on the phone"],
      ["\"Take the money\"", "joy", "\"Take it where?\" said {name}. The audience stood up.", "receiving a standing ovation while holding a giant check the wrong way up"],
    ], "They won an encyclopedia. {name} has read the spine, and says it's very good so far."),
    arc("d-fridge", "The sign", "{name} put a sign on the fridge that says FRIDGE. Since then, nobody's lost the fridge.", "proudly presenting a refrigerator with a handwritten label", [
      ["Do the stove", "joy", "There's one on the stove now. It says FRIDGE. {name} says that's the spare.", "between a refrigerator and a stove that both have the same label"],
      ["Take it down", "sore", "You took it down. You were both in the hallway for an hour.", "lost in a hallway holding a flashlight"],
      ["Make one for {name}", "bond", "They wore it all day. People kept calling them {name}. \"How do they know?\" they whispered.", "wearing a name label and looking amazed as strangers greet them"],
    ], "There's one on the front door. It says OTHER SIDE. It's on both sides."),
    arc("d-professor", "The professor", "A professor has come to study how {name} solves problems. \"I wait,\" said {name}, \"and then it's a different problem.\" She's put down her pen.", "on a couch opposite an astonished professor with a notebook", [
      ["Let her stay", "bond", "It's been a month. She's sold her car. She laughs now, mostly at birds.", "sitting in the grass with a blissful professor watching birds"],
      ["Look at her notes", "calm", "There are ninety pages of charts. The last page says \"oh.\"", "peeking into a notebook over a professor's shoulder"],
      ["Show her something", "proud", "{name} showed her how to bring in all the groceries in one trip. You leave most of them in the car. \"It's a second pantry,\" she whispered.", "presenting a car full of groceries to an awestruck professor"],
    ], "{name} has an honorary degree. They keep it in the freezer, so it won't go off."),
    arc("d-canoe", "No instructions", "{name} put a bookcase together without the instructions. It's a canoe.", "standing proudly beside a canoe made of bookcase parts", [
      ["Put the books in", "joy", "It floats. The library's been on the phone.", "paddling a canoe full of books"],
      ["Take it to the lake", "bond", "It was lovely out there. Another couple went by in a wardrobe. They nodded.", "in a canoe on a lake passing people rowing a wardrobe"],
      ["Find the instructions", "proud", "They're for a canoe.", "holding up instructions with total vindication"],
    ], "There were three screws left over. {name} has made a smaller canoe."),
  ],
  drama: [
    arc("m-papercut", "The wound", "{name} has a paper cut. They've asked that everyone be gathered.", "draped across a couch holding up one bandaged finger", [
      ["Get a bandage", "sore", "\"Not the beige,\" they said, to the window.", "turning away from an offered bandage with great sorrow"],
      ["Gather everyone", "bond", "{other} came. {name} took their hand and gave them a lamp to remember this by. They'll need the lamp back by Friday.", "bestowing a lamp on a confused visitor from a couch"],
      ["Say it's small", "proud", "\"So was I, once,\" said {name}.", "gazing into the distance with a bandaged finger raised"],
    ], "{name} pulled through. There's going to be a gala."),
    arc("m-exit", "The exit", "{name} stormed out forever and has had to come back for their keys.", "in a doorway in a dramatic coat, holding out one hand", [
      ["Hand them over", "joy", "They took them without a word, turned, and walked into the closet. They've decided to stay in there. Coming out would look weak.", "standing with dignity among coats in a dark closet"],
      ["Pretend you didn't see", "bond", "You looked at the ceiling. They stormed out again. It was better this time. They'd found the pause.", "making a magnificent second exit through a front door"],
      ["Hide the keys", "mess", "They've stormed out of every room in the house. They're running out of house.", "storming from room to room in a flowing coat"],
    ], "{name} made it to the corner. They've been standing there in profile for two hours."),
    arc("m-memoirs", "The memoirs", "{name} is writing their memoirs. They're on volume four. They've gotten as far as breakfast.", "at a desk with a quill and towering stacks of paper beside a plate of toast", [
      ["Read some", "sore", "You're in it. You're called The Other One. You leave in chapter six, in the rain. You've never been so well written.", "watching anxiously as someone reads a thick manuscript"],
      ["Find an editor", "joy", "She cut it to one word. The word's \"Behold.\" {name} says she understands them.", "holding up a single page with one word as if it were sacred"],
      ["Ask what happens next", "calm", "{name} looked at the toast for a long time. \"We'll see,\" they said.", "staring meaningfully at a slice of toast"],
    ], "The film rights have sold. {name} will be playing the toast."),
    arc("m-rain", "It's personal", "It rained on {name}. They're on the roof, about to have it out with the sky. They've brought a chair.", "on a rooftop in the rain shouting at the clouds beside a chair", [
      ["Go up there", "bond", "You held the umbrella while they finished. The sun came out. \"Don't,\" said {name}. \"Not now.\"", "on a wet roof turning away from a sudden sunbeam"],
      ["Call them in", "sore", "\"One of us is leaving,\" they shouted, \"and I live here.\"", "pointing at a storm cloud from a rooftop"],
      ["Side with the rain", "joy", "There was a long roll of thunder. {name} has decided that was meant for you.", "looking smug on a roof as lightning flashes elsewhere"],
    ], "It stopped around four. {name} accepted its apology. They accepted it several times."),
    arc("m-coffee", "Forty minutes", "{name} gave up coffee at noon. It's 12:40. They've asked not to be remembered like this.", "wrapped in a blanket by a window clutching an empty mug", [
      ["Pour a cup nearby", "joy", "They turned their face to the wall. An arm came out behind them, holding a mug.", "facing a wall with one arm stretched back holding a mug"],
      ["Encourage them", "sore", "\"Tell my story,\" said {name}. You asked which part. \"The last forty minutes.\"", "gripping someone's sleeve with trembling intensity"],
      ["Time it", "proud", "They made it to one o'clock. There's a plaque on the chair.", "unveiling a small plaque on an armchair"],
    ], "{name} is back on coffee. They'd like it known that it was a mutual decision."),
  ],
  theory: [
    arc("t-string", "The wall", "{name} has covered a wall in photos and red string. So far it proves that somebody in this house is using a lot of red string.", "before a wall of photos and red string holding a magnifying glass", [
      ["Follow the string", "joy", "It goes out of the window, around the block, and back in to {name}'s own ankle. \"So that's how they're doing it,\" they said.", "tracing red string to their own ankle with horror"],
      ["Confess", "sore", "\"That's what they'd want you to say,\" said {name}, and moved your photo closer to the middle.", "pinning a photo to the center of a string-covered wall"],
      ["Buy more string", "sore", "The store had a wall like it. The man behind the counter was near the center. So was {name}. They looked at each other for some time.", "in a hardware store facing a clerk with a string-covered wall behind him"],
    ], "{name} has solved it. It was the cat. They don't have a cat. That's how far up it goes."),
    arc("t-neighbor", "The file", "The new neighbor said \"good morning\" at 11:58. {name} has opened a file.", "peering through blinds with binoculars and a manila folder", [
      ["Read the file", "joy", "\"Subject seems pleasant,\" it says, four times, underlined harder each time.", "frowning at a file covered in underlining"],
      ["Go and say hello", "sore", "He has a file too. It's on {name}, and it's thicker. {name} was flattered, and then they weren't.", "at a neighbor's door as both hold matching folders"],
      ["Wait for noon", "sore", "\"Good afternoon,\" he said, at exactly twelve. {name} had to lie down.", "lying on the floor beneath a window clutching a stopwatch"],
    ], "They had lunch. {name} secretly swapped the plates. So did he. They both ate their own."),
    arc("t-mustache", "Being followed", "{name} thinks they're being followed. They've put on a fake mustache. The person behind them has put one on too.", "walking down a street in a fake mustache glancing backward", [
      ["Lose them", "joy", "They went through a revolving door, and {name} came out behind. So now {name}'s the one following. It's far less stressful.", "tiptoeing behind someone in a matching fake mustache"],
      ["Confront them", "bond", "It was {other}. They'd only wanted to give back an umbrella. They kept the mustache. It suits them.", "receiving an umbrella from a friend in a fake mustache"],
      ["Take it off", "sore", "Nobody recognized {name}. They've had to put it back on to get into the house.", "at their own front door reattaching a fake mustache"],
    ], "By the end there were eight of them in a line, all in mustaches. Somebody asked if it was for charity."),
    arc("t-terms", "The terms and conditions", "{name} read all of the terms and conditions. They're the first person who ever has. The phone rang before they'd closed the page.", "at a computer in the dark as a phone rings", [
      ["Answer it", "bond", "\"What did you think of the ending?\" said a woman. {name} said they hadn't seen it coming. She had to put the phone down for a moment.", "on the phone in the dark, moved"],
      ["Let it ring", "sore", "It rang two hundred times. That was in there too. Section forty.", "watching a phone ring while checking a long document"],
      ["Ask what it said", "calm", "\"It isn't addressed to us,\" said {name}, and closed the curtains.", "drawing curtains with a grave expression"],
    ], "{name} scrolled back up and pressed \"I do not agree.\" All over the city, people's music stopped."),
    arc("t-password", "The password", "{name} has put a password on the front door. They've forgotten it, and they won't let themself in.", "locked outside their own front door whispering through the mail slot", [
      ["Give them a hint", "sore", "\"How do you know there's a hint?\" they said, through the mail slot, from outside.", "narrowed eyes visible through a mail slot"],
      ["Open the door", "joy", "\"That's a breach,\" said {name}, and stayed on the step. They respect it too much.", "refusing to walk through a wide open front door"],
      ["Guess", "proud", "It's \"password.\" {name} changed it on the spot. It's \"the old password.\"", "typing on a door keypad while shielding it with a hat"],
    ], "They got in by pretending to be a cousin. They've written themself up."),
  ],
  expert: [
    arc("k-plumber", "The wrench", "{name} told the plumber he was holding the wrench wrong. He's handed it to them and put his coat on.", "in a kitchen being handed a wrench by a calm plumber", [
      ["Ask him to stay", "sore", "\"No, no,\" said the plumber, from the good chair. \"I'd like to learn.\"", "under a sink while a plumber watches from an armchair with a drink"],
      ["Let {name} try", "proud", "The sink works. The kitchen light comes out of the tap now, but the sink works.", "beside a tap with light pouring out of it"],
      ["Call another plumber", "joy", "He agreed with {name}. He isn't a plumber. He'd heard there was a discussion.", "deep in debate with a man in a bathrobe over a sink"],
    ], "{name} explained it to the leak until it stopped."),
    arc("k-actually", "The end of the table", "{name} said \"actually\" at a dinner party. Nobody's been seen from that end of the table since.", "talking at a long dinner table where one end is mysteriously empty", [
      ["Go and look", "joy", "They're under it. They've got bread and a candle. \"Is it over?\" whispered a woman named Joan.", "lifting a tablecloth to find dinner guests hiding with a candle"],
      ["Mention the weather", "sore", "{name} put down their fork. You felt the whole room go.", "setting down a fork and drawing a breath as guests close their eyes"],
      ["Ask a question", "tired", "It was two in the morning when they finished. The answer was \"sometimes.\"", "at a whiteboard beside a dinner table of sleeping guests"],
    ], "{name} has been invited to every dinner on the street. They're all on the same night."),
    arc("k-encyclopedia", "Fine. You do it.", "{name} wrote to the encyclopedia about a mistake. The encyclopedia wrote back, \"Fine. You do it.\" There are thirty boxes on the step.", "on a doorstep dwarfed by stacked boxes of encyclopedias", [
      ["Start with A", "tired", "They've finished \"aardvark.\" It's six hundred pages. The aardvark comes out of it well.", "typing furiously beside an aardvark posing for reference"],
      ["Send it back", "sore", "It came back with a note. \"Actually, you've used the wrong label.\" {name} went pale with respect.", "reading a note with awe beside returned boxes"],
      ["Write a short one", "proud", "It's one page. It says \"Ask me,\" and there's a phone number.", "handing over a single sheet of paper with satisfaction"],
    ], "{name} is up to \"bee.\" The bees have asked for a right of reply."),
    arc("k-why", "Why", "A six-year-old asked {name} why the sky's blue. Then she asked why. Then she asked why. It's dark now.", "on a park bench at night explaining something to a small child", [
      ["Step in", "joy", "\"Let them finish,\" said the child.", "gesturing at a diagram drawn in the dirt while a child holds up a hand"],
      ["\"Just say because\"", "sore", "\"Because,\" said {name}, and felt something they'd carried for years get up and leave.", "slumped on a bench after saying one word"],
      ["\"Ask her why\"", "bond", "\"Why do you want to know?\" said {name}. \"I don't,\" said the child. \"You looked lonely.\"", "sitting quietly beside a small child on a bench under a street lamp"],
    ], "They got as far as the beginning of everything. The child asked what was before that, and then had to go. It was bath time."),
    arc("k-wrong", "The spot", "{name} was wrong about something today. It was small. They've gone back to see where it happened.", "standing solemnly in a supermarket aisle", [
      ["Go with them", "bond", "It was by the bread. You both stood there a while. \"I was so sure,\" they said.", "being comforted in front of shelves of bread"],
      ["Don't bring it up", "sore", "\"You're not bringing it up,\" said {name}, at dinner, and again at breakfast.", "eyeing someone suspiciously over breakfast"],
      ["Say it happens to everyone", "proud", "\"Actually,\" said {name}, and then they stopped. It was the bravest thing you've ever seen.", "with a finger raised and mouth closed, trembling with effort"],
    ], "They checked again. They'd been right about being wrong. They've had that framed."),
  ],
  tough: [
    arc("h-spider", "The spider", "{name} isn't scared of the spider. They've just decided to live on the table.", "standing on a kitchen table with crossed arms near a small spider", [
      ["Take it outside", "proud", "You carried it out in a glass. \"It knows what it did,\" said {name}, from the table, for the rest of the evening.", "calling out threats from on top of a table"],
      ["Get up there too", "joy", "There's more room than you'd think. The spider brought its own chair.", "on a crowded table beside a spider with a tiny chair"],
      ["Introduce them", "bond", "They looked at each other. {name} nodded. It nodded. They've agreed never to discuss it.", "nodding respectfully at a spider"],
    ], "The spider's gone. {name} says they had words. Nobody's asked which words."),
    arc("h-film", "Something in their eye", "{name} got something in their eye during a film about a lost dog. It's been in there for two days.", "on a couch in the dark wiping one eye with a fist", [
      ["Hand them a tissue", "bond", "\"For the dust,\" said {name}. \"Of course,\" you said. You both watched the dust for a while.", "sitting shoulder to shoulder on a couch with a box of tissues"],
      ["Mention the dog", "sore", "They had to go out and chop some wood. There isn't any wood. They're in the yard with a chair.", "in a yard at night glaring at a chair with an axe over one shoulder"],
      ["Put on the sequel", "joy", "The dog has a friend in this one. {name} left the room very slowly, so it wouldn't look like leaving.", "backing out of a living room with a stiff jaw"],
    ], "There's a dog bed in the hall. There's no dog. It's \"in case one's passing.\""),
    arc("h-jar", "The jar", "{name} can't open a jar. They've told it to sit there and think about what it's done.", "leaning over a jar of pickles in a stare-down", [
      ["Try it yourself", "sore", "It opened right away. \"I loosened it,\" said {name}. It was a different jar.", "looking away while someone else holds an open jar"],
      ["Get more jars", "mess", "They've lined up a dozen. {name} walks up and down in front of them. It's the quiet ones you have to watch.", "pacing in front of a lineup of jars like a drill sergeant"],
      ["Walk away slowly", "proud", "There was a pop behind you. {name} didn't turn around. They'd waited their whole life not to turn around.", "walking away in slow motion as a jar lid flies off behind them"],
    ], "They've come to an understanding. {name} eats the crackers plain, and the jar knows why."),
    arc("h-lightclub", "A typo", "{name} joined a fight club. It was a typo. It's a light club. They meet on Wednesdays and bring lamps.", "in a basement ring of people each holding a cozy lamp", [
      ["\"Stay\"", "bond", "First rule, everybody gets a turn to talk about theirs. {name} brought a desk lamp. They needed a minute.", "emotionally presenting a desk lamp to a supportive circle"],
      ["\"Leave\"", "sore", "\"Nobody leaves,\" said a very large man, and then, softly, \"without a bulb.\"", "being handed a light bulb by an enormous gentle man"],
      ["\"Start a real one\"", "joy", "Eleven people came to {name}'s garage. They'd all brought lamps.", "in a garage full of tough people holding table lamps"],
    ], "They've made {name} the doorman. Nobody's getting in without a shade."),
    arc("h-hug", "The hug", "Somebody hugged {name} at the bus stop, by mistake. {name} has been asking around. They'd like to know who, and whether it was a message.", "at a bus stop questioning commuters with a stern look", [
      ["Hug them", "bond", "It was like hugging a wardrobe. After a minute the wardrobe patted you, once.", "being hugged while standing completely rigid, one hand slowly rising"],
      ["Help find out who", "bond", "It was a retired teacher called Bev. She'd thought {name} was her nephew. Every other Sunday, now, {name} is.", "at a cozy kitchen table with a cheerful elderly teacher"],
      ["Say it happens", "sore", "\"Not to me,\" said {name}. They waited at that stop until the last bus.", "alone at a bus stop at night looking down the road"],
    ], "{name} has been standing at the bus stop with their arms slightly out. It's for balance."),
  ],
  cheap: [
    arc("c-coupon", "Free", "{name} has a coupon for a free sandwich. It expires in an hour. The sandwich is in another state.", "in a car gripping a tiny coupon and a map", [
      ["Go", "fed", "They made it with a minute left. It was tuna. With gas it came to two hundred and eleven dollars. \"Free,\" said {name}, and wept.", "weeping with joy over a small sandwich at a counter"],
      ["Let it go", "sore", "There was a short service. {name} read out the terms.", "in dark clothes beside a tiny framed coupon"],
      ["Call ahead", "bond", "The manager stopped the clock. He's got one at home himself, for a blender, from 1998. He understands.", "on the phone with a hand over their heart"],
    ], "{name} mailed it in. The sandwich came in an envelope. They say it's the best thing they've ever eaten."),
    arc("c-samples", "Dinner out", "{name} took you to dinner at the supermarket. It was all free samples. There were five courses.", "in a supermarket aisle at a candlelit sample stand", [
      ["Enjoy it", "fed", "A man with a toothpick told you about his cheese, and then about his brother. {name} had the cheese again, for the brother.", "listening kindly to a man at a cheese sample table"],
      ["Buy something", "sore", "The whole store went quiet. Someone came down from an office to see it.", "at a checkout with one item as the entire staff stares"],
      ["Leave a tip", "joy", "{name} left the toothpick.", "placing a single toothpick on a counter with ceremony"],
    ], "{name} has a loyalty card for it. The tenth sample is a sample."),
    arc("c-heating", "February", "{name} won't turn the heat on before February. You can see your words. They've asked you to use shorter ones.", "indoors in five sweaters with visible breath", [
      ["Put on a coat", "sore", "\"That's my other one,\" said {name}, from inside four others.", "buried in layers of coats with only their eyes showing"],
      ["Reach for the dial", "joy", "{name} was there before you'd touched it. They'd been asleep, in another building.", "appearing out of nowhere beside a thermostat in pajamas"],
      ["Argue about it", "calm", "It warmed the room two degrees. {name} says to keep going.", "warming their hands in front of someone shouting"],
    ], "{name} has invited twelve people over and asked them to stand close."),
    arc("c-mint", "The mint", "{name} has worked out who owes what. They've gone back to 2016. You owe them for a mint.", "at a desk with an adding machine and an endless paper roll", [
      ["Pay for the mint", "bond", "It was twelve cents. They gave you a receipt, then a hug, then a receipt for the hug.", "handing over a receipt with a warm embrace"],
      ["Check the math", "sore", "It's perfect. There's a chart. On the last page, it turns out they owe you a house.", "turning pale at the last page of a ledger"],
      ["Offer them a mint", "calm", "They held it for a long time. \"So we're even,\" said {name}, and something left their shoulders.", "holding a single mint up to the light in relief"],
    ], "{name} has forgiven the mint. They had it notarized. That was nine dollars. They'd like to talk about the nine dollars."),
    arc("c-couch", "Curbside", "There was a couch on the curb with a sign that said FREE. {name} talked him down.", "shaking hands with a baffled man beside a couch on a curb", [
      ["Bring it in", "proud", "It has a hole, a smell, and nineteen dollars in it. {name} says it's already paid for itself.", "holding up nineteen dollars found in a shabby couch"],
      ["Put it back", "joy", "By the time you'd carried it to the curb, {name} had a line. Viewings are by appointment.", "managing a queue of people for a curbside couch with a clipboard"],
      ["Ask why it was free", "sore", "\"It talks,\" said the man. So far it's only said \"Feet,\" which {name} respects.", "lifting their feet off a couch with new respect"],
    ], "{name} got the couch, the sign, and the curb."),
  ],
};

export const PERSONA_ARCS: Arc[] = Object.entries(BY_TYPE).flatMap(([persona, arcs]) => arcs.map((row) => ({ ...row, persona: persona as PersonaId })));

export const PERSONA_FACTS: Record<string, string> = {
  favor: "Owes a family of fourteen one favor. It's in the book.",
};

/** The last word, for people who always have one. */
export const PERSONA_KICKERS: Record<PersonaId, string[]> = {
  street: ["{name} made one call. It's handled.", "Three people have already asked {name} if you need anything.", "{name} says don't worry about how."],
  fancy: ["{name} found the whole thing a little over-lit.", "{name} would have paired it with something drier.", "{name} has asked if it could happen again, but in the evening."],
  dim: ["{name} says that's exactly how they planned it. They'd planned it afterward.", "{name} has written it down so they'll remember. It says \"it.\"", "{name} thinks the main thing is that nobody was at sea."],
  drama: ["{name} has asked for a moment. It's been forty of them.", "{name} would like to be played by somebody taller.", "{name} said \"and scene,\" and left. They live here."],
  theory: ["{name} says that's what they want you to think. They won't say about what.", "{name} has added you to the wall. You're near the edge. It's a compliment.", "{name} counted everybody in, and counted everybody out. There's one over."],
  expert: ["{name} has a small correction. You should sit down.", "{name} says that technically it was a goose the whole time. There was no goose.", "{name} would have told you, if you'd asked. You had asked."],
  tough: ["{name} isn't smiling. That's just how their face went.", "{name} says it was nothing. They've told everyone it was nothing.", "{name} flexed at a bird on the way home. The bird was impressed."],
  cheap: ["{name} kept the bag.", "It came to nothing. {name} got ten percent off.", "{name} asked if there was a senior discount. For the couch."],
};
