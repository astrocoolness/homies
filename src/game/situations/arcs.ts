import { LADDER, LADDER_FACTS } from "./ladder";
import { MOMENTS } from "./moments";
import { SAGAS } from "./sagas";
import { PERSONA_ARCS, PERSONA_FACTS } from "./personas";
import type { Arc } from "./types";

/**
 * House rules for anything added here:
 *  - The Homie is always completely serious.
 *  - One strange thing per situation. Everything around it stays ordinary.
 *  - The last word of the line is the funny one.
 *  - The world answers with its own logic. It never winks.
 *  - If a choice could be cut and nothing changes, cut it.
 *
 * {name} is the Homie (they/them), {other} is another Homie or a neighbor,
 * {NAME} is the name in capitals.
 */

export const FACTS: Record<string, string> = {
  denise: "Lives with a traffic cone named Denise.",
  twocones: "Denise's sister moved in. Nobody has said for how long.",
  boat: "There is a boat in the living room.",
  goose: "A goose has been here, and may be back.",
  goosestaff: "Reports to a goose.",
  nemesis: "Has a nemesis. He is nine.",
  promoted: "Is senior at a company they don't work for.",
  vending: "Owes a vending machine one snack.",
  forgiven: "Was forgiven by a vending machine.",
  phil: "Is in a group chat with Phil. Just Phil.",
  sold: "Was sold as art. Delivery is pending.",
  loan: "Is on permanent loan to themself.",
  sides: "Has sides now, because of the haircut.",
  landlord: "Is at war with Mr. Pell, by sign.",
  ghost: "Collects rent from a ghost.",
  pier: "Knows a man who bought a pier.",
  yes: "Can't say no. It's a condition.",
  famous: "Has been in the paper. It was about soup.",
  ladder: "Has a ladder. Nobody will say whose.",
  thursday: "Is not to be asked about Thursday.",
  ...LADDER_FACTS,
  ...PERSONA_FACTS,
};

const ORIGINALS: Arc[] = [
  {
    id: "cone",
    title: "The cone",
    setup: [
      "{name} came home with a traffic cone. \"It was alone,\" they said. It is wearing a scarf.",
      "There is a traffic cone at the kitchen table. {name} has given it a coaster.",
    ],
    choices: [
      {
        label: "Take it back",
        text: "You returned it together. The road crew was kind about it. {name} said goodbye for eleven minutes. One of the workers had to go sit in the truck.",
        mark: "bond",
        shot: "saying a tearful goodbye to a traffic cone beside a road crew",
      },
      {
        label: "Let it stay",
        text: "Her name is Denise. Denise gets the good chair.",
        mark: "joy",
        gives: "denise",
        shot: "sitting beside a traffic cone in a scarf that has the best armchair",
      },
      {
        label: "Ask about the scarf",
        text: "\"It's November,\" said {name}, in the voice you use with children. It is not November. Then, quieter: \"She has a sister.\" There is a second cone at the window.",
        mark: "calm",
        then: [
          {
            label: "Let the sister in",
            text: "They haven't said a word to each other. {name} says that's how you know it's family.",
            mark: "joy",
            gives: "twocones",
            shot: "between two traffic cones in scarves that are not speaking to each other",
          },
          {
            label: "Close the curtain",
            text: "You closed the curtain. When you opened it again the cone was closer.",
            mark: "sore",
            gives: "denise",
            shot: "peering through a curtain at a traffic cone that is very close to the window",
          },
        ],
      },
    ],
    alone: "{name} handled the cone alone. There are three now, and a schedule.",
    aloneGives: "denise",
    shot: "at a kitchen table with a traffic cone wearing a scarf",
  },
  {
    id: "sign",
    title: "A new sign",
    setup: [
      "Mr. Pell, the landlord, taped up a sign: WHOEVER IS DOING IT, STOP. {name} has done nothing and has already confessed to four things.",
      "There's a sign in the stairwell. WHOEVER IS DOING IT, STOP. {name} has read it nine times and is starting to think it's them.",
    ],
    choices: [
      {
        label: "Put up a sign back",
        text: "Yours said NO. By dinner there was a reply, and it was laminated. He owns a laminator. This was never going to be a fair fight.",
        mark: "joy",
        gives: "landlord",
        shot: "in a stairwell staring at a wall of laminated signs",
      },
      {
        label: "Ask what \"it\" is",
        text: "Mr. Pell looked at {name} for a long time. \"I have no idea,\" he said. \"I put that sign up in every building. Somebody always stops something.\"",
        mark: "calm",
        shot: "talking to an elderly landlord beside a paper sign",
      },
      {
        label: "Stop doing it",
        text: "{name} stopped. They don't know what they stopped. The upstairs neighbor sent a fruit basket.",
        mark: "fed",
        shot: "holding a fruit basket and looking unsure why",
      },
    ],
    alone: "{name} stopped everything, to be safe. They have been sitting in the hallway since noon.",
    shot: "in a stairwell reading an alarming paper sign",
  },
  {
    id: "office",
    title: "Wrong office",
    grown: true,
    setup: [
      "{name} walked into the wrong building on Tuesday and has been working there since. They've been promoted twice. They don't know what the company does.",
    ],
    choices: [
      {
        label: "Tell them to quit",
        text: "{name} resigned. The company called it \"a bold opening position\" and gave them a parking space.",
        mark: "proud",
        gives: "promoted",
        shot: "in an office holding a resignation letter while colleagues applaud",
      },
      {
        label: "Find out what they do",
        text: "{name} asked, in the big meeting, what the company does. Nobody spoke. A man in a vest began to cry. Eleven years, and he'd thought it was just him.",
        mark: "bond",
        gives: "promoted",
        shot: "standing in a boardroom while a man in a vest weeps with relief",
      },
      {
        label: "Go for a third promotion",
        text: "Granted. {name} is now their own manager. They had a one-on-one this afternoon and it did not go well.",
        mark: "proud",
        gives: "promoted",
        then: [
          {
            label: "Side with the manager",
            text: "{name} has been placed on a performance plan by {name}. The goals are vague. They feel this was deliberate.",
            mark: "sore",
            shot: "sitting on both sides of a desk having a tense meeting with an empty chair",
          },
          {
            label: "Side with the employee",
            text: "{name} walked out in solidarity with {name}. The strike ended at three, when one of them got hungry.",
            mark: "fed",
            shot: "alone on a picket line with a blank sign",
          },
        ],
      },
    ],
    alone: "{name} chaired a meeting today. The minutes say, in full, \"{name} nodded.\" The share price went up.",
    aloneGives: "promoted",
    shot: "in a suit jacket at an office desk, looking confused",
  },
  {
    id: "party",
    title: "Somebody's birthday",
    setup: [
      "{name} is at a birthday party and doesn't know whose. It's been forty minutes. It's too late to ask. They're messaging you from the bathroom.",
    ],
    choices: [
      {
        label: "\"Guess a name\"",
        text: "{name} raised a glass \"to Kevin.\" There is no Kevin. An old man at the back put his hand on his heart and said, \"That was my father's name.\" They've been hugging since.",
        mark: "bond",
        shot: "at a party being hugged by an emotional old man",
      },
      {
        label: "\"Look at the cake\"",
        text: "The cake says HAPPY BIRTHDAY {NAME}. They had been so happy for whoever it was.",
        mark: "joy",
        shot: "at a surprise party staring at a birthday cake, slowly realizing",
      },
      {
        label: "\"Fake an emergency\"",
        text: "{name} stood up and said, \"My soup.\" Everybody nodded. Four other people left right behind them, also citing soup.",
        mark: "joy",
        shot: "hurrying out of a party followed by four other guests",
      },
    ],
    alone: "{name} stayed until the end, helped clean up, and has been invited back every year. They still don't know.",
    shot: "in a party hat at a crowded party, looking politely lost",
  },
  {
    id: "goose",
    title: "The goose",
    setup: [
      "There's a goose in the kitchen. {name} says to act normal. The goose is wearing a lanyard.",
      "{name} opened the fridge and a goose closed it. It has a lanyard. It seems to know where things go.",
    ],
    choices: [
      {
        label: "Read the lanyard",
        text: "It says VISITOR. So somebody signed it in. You found the sheet. Under \"Reason for visit\" it says: you know.",
        mark: "calm",
        then: [
          {
            label: "Give it the tour",
            text: "It paused at the bathroom and looked at {name}, then at the grout, then at {name}. It wrote nothing down. It didn't have to.",
            mark: "sore",
            gives: "goose",
            shot: "giving a house tour to a goose wearing a lanyard",
          },
          {
            label: "Say you don't know",
            text: "The goose nodded slowly, the way a doctor does. It left a card. The card has a footprint on it and a time.",
            mark: "sore",
            gives: "goose",
            shot: "being handed a business card by a goose",
          },
        ],
      },
      {
        label: "Shoo it out",
        text: "It left, with the spatula, and with what {name} describes as \"all of our leverage.\"",
        mark: "mess",
        gives: "goose",
        shot: "chasing a goose that is carrying a spatula",
      },
      {
        label: "Offer it tea",
        text: "It stayed for a second cup. It has thoughts about the curtains. {name} has agreed to \"look into it.\"",
        mark: "joy",
        gives: "goose",
        shot: "having tea at a small table with a goose wearing a lanyard",
      },
    ],
    alone: "The goose left on its own. Everything in the kitchen has been moved two inches to the left.",
    aloneGives: "goose",
    shot: "in a kitchen face to face with a goose wearing a lanyard",
  },
  {
    id: "mannequin",
    title: "Words were said",
    setup: [
      "{name} bumped into a mannequin, apologized, and felt the mannequin was cold about it. They'd like to go back.",
    ],
    choices: [
      {
        label: "Go back with them",
        text: "They asked you to wait outside. It took an hour. \"There was a lot I didn't know,\" said {name}. They won't tell you more. It isn't their story to tell.",
        mark: "bond",
        shot: "having a heartfelt conversation with a shop mannequin",
      },
      {
        label: "Help write a letter",
        text: "It runs four pages. The first three are gracious. The fourth is an invoice.",
        mark: "proud",
        shot: "writing a very long letter at a desk by lamplight",
      },
      {
        label: "\"Let it go\"",
        text: "{name} has let it go. They have told you that they've let it go six times, once through a door.",
        mark: "sore",
        shot: "leaning in a doorway insisting everything is fine",
      },
    ],
    alone: "{name} went back alone. The mannequin has been moved to another window. Both sides are calling it a coincidence.",
    shot: "in a clothing store having a standoff with a mannequin",
  },
  {
    id: "gym",
    title: "A gym, by accident",
    grown: true,
    setup: [
      "{name} thought they were signing a get-well card. It was a gym membership. To cancel, you need a form. The form is at the gym. On the fourth floor.",
    ],
    choices: [
      {
        label: "Go get the form",
        text: "Four flights. At the top a woman stamped the form and said, \"That was the workout.\" {name} is technically in shape.",
        mark: "tired",
        shot: "collapsed at the top of a long staircase holding a form",
      },
      {
        label: "Just keep paying",
        text: "Thirty dollars a month, forever, for a building they'll never enter. \"Like a lighthouse,\" said {name}. \"It's enough to know it's there.\"",
        mark: "calm",
        shot: "gazing fondly at a gym from across the street",
      },
      {
        label: "Say they've moved",
        text: "\"To where?\" asked the gym. {name} panicked and said \"the sea.\" The gym has a location in the sea.",
        mark: "joy",
        shot: "on a pier looking at a gym that floats on the water",
      },
    ],
    alone: "{name} went to the gym to cancel and is now teaching the Tuesday class. It's mostly sitting. It's full until March.",
    shot: "at a gym reception desk looking trapped",
  },
  {
    id: "vending",
    title: "Nine snacks",
    setup: [
      "{name} bumped a vending machine and nine snacks fell out. They gave eight back. They haven't slept.",
    ],
    choices: [
      {
        label: "Return the ninth",
        text: "They'd eaten it. They fed in a note that said I'M SORRY. The machine took it, whirred for a while, and displayed: OK.",
        mark: "sore",
        gives: "vending",
        shot: "feeding an apology note into a glowing vending machine at night",
      },
      {
        label: "Get a lawyer",
        text: "They hired {other}. {other} told the machine everything.",
        mark: "sore",
        gives: "vending",
        shot: "in a hallway while a friend confesses everything to a vending machine",
      },
      {
        label: "Destroy the evidence",
        text: "There isn't any. They ate it. {name} went very still. \"So it's inside me.\"",
        mark: "fed",
        gives: "vending",
        shot: "clutching their stomach in horror under a streetlight",
      },
    ],
    alone: "{name} has started crossing the street to avoid the vending machine. This morning it was on the other side.",
    aloneGives: "vending",
    shot: "surrounded by fallen snacks in front of a vending machine",
  },
  {
    id: "nemesis",
    title: "The nemesis",
    setup: [
      "{name} has a nemesis. He's nine. He waved, {name} didn't wave back in time, and now it's a whole thing.",
    ],
    choices: [
      {
        label: "\"So wave at him\"",
        text: "{name} waved. The boy turned around to see who it was for. There was nobody there. He shook his head. {name} says we've lost the street.",
        mark: "sore",
        gives: "nemesis",
        shot: "waving at an unimpressed child across a street",
      },
      {
        label: "Negotiate",
        text: "{name} gets mornings. The boy gets the crosswalk, the good bench, and weekends. {name} shook his hand and thinks it went well.",
        mark: "proud",
        gives: "nemesis",
        shot: "solemnly shaking hands with a small child at a picnic table covered in papers",
      },
      {
        label: "Move away",
        text: "They saw three apartments today. He was in the second one. \"Good light,\" he said.",
        mark: "sore",
        gives: "nemesis",
        shot: "viewing an empty apartment where a small child is already standing",
      },
    ],
    alone: "{name} tried ignoring the boy. The boy is better at it.",
    aloneGives: "nemesis",
    shot: "locked in a staring contest with a small child across a street",
  },
  {
    id: "haunted",
    title: "Something in the night",
    setup: [
      "{name} thinks the place is haunted. At 3 a.m. the cupboard opens and the cereal goes down. {name} is always asleep for it, except for the walking and the eating.",
    ],
    choices: [
      {
        label: "Set up a camera",
        text: "It's {name}, in the dark, eating cereal and whispering \"who's there.\" {name} watched it twice. \"So it can look like me,\" they said.",
        mark: "joy",
        shot: "eating cereal in a dark kitchen, seen on a grainy night camera",
      },
      {
        label: "Leave it a note",
        text: "The note said PLEASE STOP. In the morning there was an answer, in {name}'s handwriting. YOU FIRST.",
        mark: "sore",
        shot: "reading a note on a refrigerator with growing alarm",
      },
      {
        label: "Charge it rent",
        text: "The ghost paid, in cash, on time. It was {name}'s cash. \"Finally,\" said {name}, \"somebody around here pulling their weight.\"",
        mark: "proud",
        gives: "ghost",
        shot: "happily counting money left on a kitchen counter at dawn",
      },
    ],
    alone: "{name} stayed up all night to catch the ghost. Nothing happened. Nobody ate. \"It knows,\" said {name}.",
    shot: "hiding under a blanket with a flashlight in a dark kitchen",
  },
  {
    id: "haircut",
    title: "To save time",
    setup: [
      "{name} cut their own hair to save time. It took five hours. They're standing in front of you and would like you to say something.",
    ],
    choices: [
      {
        label: "\"It's nice\"",
        text: "\"You paused,\" said {name}. You did pause. Everybody heard it.",
        mark: "sore",
        shot: "with a dreadful homemade haircut waiting for a compliment",
      },
      {
        label: "\"What were you going for?\"",
        text: "\"Just the ends.\" They kept finding more ends. It turns out it's ends all the way in.",
        mark: "calm",
        shot: "with a very uneven haircut holding scissors and explaining",
      },
      {
        label: "\"Try a hat\"",
        text: "The hat fit on the left. That's how you both learned there are sides now.",
        mark: "joy",
        gives: "sides",
        shot: "wearing a hat that sits at an impossible angle on an uneven haircut",
      },
    ],
    alone: "{name} evened it out. Then they evened that out. They're calling it finished because there isn't any more.",
    aloneGives: "sides",
    shot: "holding scissors in a bathroom full of hair clippings",
  },
  {
    id: "groupchat",
    title: "Added",
    setup: ["{name} has been added to a group chat. It's called DO NOT ADD {NAME}."],
    choices: [
      {
        label: "Say hi",
        text: "Forty-one people left. One stayed. His name is Phil. Phil isn't supposed to be in there either.",
        mark: "bond",
        gives: "phil",
        shot: "smiling at a phone, alone on a couch at night",
      },
      {
        label: "Say nothing, read it all",
        text: "Eleven days of it. Mostly it's about parking. Then one message, 2:14 a.m., no reply: \"honestly I miss {name}.\" {name} has it printed out.",
        mark: "bond",
        shot: "framing a printed screenshot on a living room wall",
      },
      {
        label: "Rename the chat",
        text: "It's now called WELCOME {NAME}. Nobody has mentioned it. Three people have brought over food.",
        mark: "fed",
        shot: "at the front door receiving casseroles from awkward neighbors",
      },
    ],
    alone: "{name} replied \"wrong chat?\" to be polite. They have been made an admin.",
    aloneGives: "phil",
    shot: "looking at a phone with a hand over their mouth",
  },
  {
    id: "finalist",
    title: "One of two finalists",
    setup: [
      "A letter came. {name} is one of two finalists. It doesn't say for what. The other finalist has already withdrawn, \"with relief.\"",
    ],
    choices: [
      {
        label: "Claim the prize",
        text: "It's a boat. It's in the living room. The delivery man wouldn't discuss how.",
        mark: "joy",
        gives: "boat",
        shot: "standing in a living room almost entirely filled by a wooden boat",
      },
      {
        label: "Call the other finalist",
        text: "He picked up on the first ring. \"Don't let them bring it inside,\" he said. Behind you, somebody was already measuring the door.",
        mark: "sore",
        gives: "boat",
        shot: "on the phone while delivery men carry a boat through the front door",
      },
      {
        label: "Withdraw harder",
        text: "{name} withdrew so firmly that they've won for withdrawing. There's a trophy. It's a little figure walking away.",
        mark: "proud",
        shot: "holding a trophy shaped like a tiny figure walking away",
      },
    ],
    alone: "{name} didn't answer the letter, which counted as yes. There is a boat in the living room.",
    aloneGives: "boat",
    shot: "reading an official letter with deep suspicion",
  },
  {
    id: "alarm",
    title: "The chirp",
    setup: [
      "The smoke alarm has been chirping every forty seconds since spring. {name} has started chirping back.",
    ],
    choices: [
      {
        label: "Change the battery",
        text: "Silence. {name} stood under it for a while. \"He was about to tell me something,\" they said.",
        mark: "sore",
        shot: "standing sadly beneath a silent smoke alarm",
      },
      {
        label: "Let them talk",
        text: "The alarm chirped. \"That's what I said,\" said {name}. Then they both looked at you.",
        mark: "joy",
        shot: "on a stepladder in deep conversation with a smoke alarm",
      },
      {
        label: "Chirp too",
        text: "You chirped. They both stopped. {name} slowly shook their head. Whatever you said, you can't take it back.",
        mark: "sore",
        gives: "thursday",
        shot: "beneath a smoke alarm, giving the camera a look of quiet horror",
      },
    ],
    alone: "{name} and the smoke alarm have fallen out. It chirps. {name} says, to the room, \"Some people love the sound of their own voice.\"",
    shot: "looking up at a smoke alarm mid-conversation",
  },
  {
    id: "directions",
    title: "Turn left",
    setup: [
      "{name} gave a stranger directions this morning. They were wrong. The stranger said, \"I trust you.\" He's still out there.",
    ],
    choices: [
      {
        label: "Go find him",
        text: "He was at the pier. He'd bought the pier. \"You said turn left and don't second-guess it,\" he told {name}. He has never been happier.",
        mark: "bond",
        gives: "pier",
        shot: "on a pier being warmly embraced by a grateful stranger",
      },
      {
        label: "Assume he's fine",
        text: "A postcard came. \"Still on your street, I think. The mountains are lovely.\"",
        mark: "joy",
        shot: "reading a postcard with mountains on it",
      },
      {
        label: "Fix the town instead",
        text: "{name} moved four street signs overnight. The directions are correct now. Nobody else can get home.",
        mark: "mess",
        shot: "on a ladder at night turning a street sign around",
      },
    ],
    alone: "The stranger came back to thank {name}, met someone on the way, and is getting married. {name} is giving the directions to the church.",
    shot: "pointing confidently in the wrong direction for a stranger with a map",
  },
  {
    id: "yes",
    title: "Say Yes to Everything",
    setup: [
      "{name} read half of a book called Say Yes to Everything and lent out the other half. They've agreed to nine things since breakfast. One is a triathlon.",
    ],
    choices: [
      {
        label: "\"Just say no\"",
        text: "\"Yes,\" said {name}. You both sat down.",
        mark: "sore",
        gives: "yes",
        shot: "sitting on a curb next to a towering stack of commitments",
      },
      {
        label: "Get the second half back",
        text: "It's one page. It says, \"Within reason.\"",
        mark: "calm",
        shot: "holding half of a torn book that has a single page in it",
      },
      {
        label: "Do all nine",
        text: "{name} came last in the triathlon, behind a man who was only crossing the road. He's asked for a rematch. {name} said yes.",
        mark: "tired",
        gives: "yes",
        shot: "crossing a triathlon finish line long after everyone has packed up",
      },
    ],
    alone: "{name} is now the treasurer of something. They've signed for a van.",
    aloneGives: "yes",
    shot: "surrounded by sign-up sheets, holding half a book",
  },
  {
    id: "paper",
    title: "Area Resident",
    setup: [
      "The local paper wants to interview {name} as an Area Resident. It's page two. {name} has changed shirts four times.",
    ],
    choices: [
      {
        label: "\"Be honest\"",
        text: "AREA RESIDENT HAD SOUP. \"It was hot,\" says the resident, page two, continued on page nine.",
        mark: "proud",
        gives: "famous",
        shot: "proudly holding up a newspaper with their own photo on it",
      },
      {
        label: "\"Be mysterious\"",
        text: "AREA RESIDENT REFUSES TO RULE OUT SOUP. There's a van outside now.",
        mark: "sore",
        gives: "famous",
        shot: "in sunglasses pushing past reporters while carrying a thermos",
      },
      {
        label: "\"Let {other} talk\"",
        text: "AREA RESIDENT \"A LOT,\" SAYS SOURCE CLOSE TO SOUP.",
        mark: "sore",
        gives: "famous",
        shot: "reading a newspaper with betrayal in their eyes",
      },
    ],
    alone: "{name} did the interview alone. The headline is AREA RESIDENT CORRECTS PREVIOUS HEADLINE. There was no previous headline.",
    aloneGives: "famous",
    shot: "being interviewed by a reporter on a porch",
  },
  {
    id: "museum",
    title: "Please do not lean",
    setup: [
      "{name} leaned on something in a museum. It was modern art, and now so are they. There's a crowd. The museum closes at five.",
    ],
    choices: [
      {
        label: "\"Hold still\"",
        text: "A critic wept. \"It's about waiting,\" she said. It was about waiting. The bus was at four.",
        mark: "tired",
        shot: "frozen in a gallery while an art critic weeps in front of them",
      },
      {
        label: "\"Run\"",
        text: "They were sold mid-stride, for forty thousand dollars. The buyer would like {name} delivered by Thursday.",
        mark: "mess",
        gives: "sold",
        shot: "running through a museum past a sold sticker",
      },
      {
        label: "\"Tell the guard\"",
        text: "{name} explained everything. The guard didn't move. \"Same,\" he whispered. \"2009.\"",
        mark: "bond",
        shot: "whispering to a museum guard who is standing perfectly still",
      },
    ],
    alone: "{name} stayed until closing. They've been given a small plaque and a fourteen-dollar gift card.",
    shot: "standing rigid on a gallery plinth while visitors take photos",
  },
  {
    id: "package",
    title: "For the neighbor",
    setup: [
      "{name} signed for a neighbor's package. The neighbor says they didn't order anything. The box is warm.",
    ],
    choices: [
      {
        label: "Open it",
        text: "Inside is a smaller box, also addressed to the neighbor, and a note: \"Told you they'd open it.\"",
        mark: "sore",
        shot: "kneeling over an open box that contains a smaller box",
      },
      {
        label: "Send it back",
        text: "It came back in an hour. There's a new label. It's addressed to {name}, and it's marked \"Coward.\"",
        mark: "sore",
        shot: "at the front door staring down at a cardboard box that has returned",
      },
      {
        label: "Leave it on their step",
        text: "So the neighbor left it on yours. This has gone on for six days. The box has the most steps of anyone on the street.",
        mark: "joy",
        shot: "tiptoeing away from a neighbor's doorstep at night, leaving a box",
      },
    ],
    alone: "{name} put a blanket over the box. It's quieter now. They've started saying goodnight to it.",
    shot: "holding a softly glowing cardboard box at arm's length",
  },
  {
    id: "class",
    title: "Beginner's pottery",
    setup: [
      "{name} went to a beginner's pottery class. There was a substitute. It is now their class.",
    ],
    choices: [
      {
        label: "\"Tell them the truth\"",
        text: "\"I've never done this,\" said {name}. The class wrote it down.",
        mark: "proud",
        shot: "standing before a pottery class that is taking earnest notes",
      },
      {
        label: "\"Teach something\"",
        text: "{name} taught them \"the bowl you were already making.\" There's a waiting list, and a man from Denmark.",
        mark: "proud",
        shot: "presenting a very lopsided bowl to an adoring class",
      },
      {
        label: "\"Give them all an A\"",
        text: "They did. One woman handed hers back. \"I know what I did,\" she said.",
        mark: "calm",
        shot: "in a pottery studio being handed back a graded bowl by a stern woman",
      },
    ],
    alone: "The real teacher came back. She sat in the second row. She says she's learning a lot.",
    shot: "at the front of a pottery class covered in clay",
  },
  {
    id: "thankyou",
    title: "You're welcome",
    setup: [
      "{name} got a thank-you card. \"We couldn't have done it without you,\" it says. It's signed by eleven people. {name} hasn't done anything.",
    ],
    choices: [
      {
        label: "Write back",
        text: "{name} wrote, \"What did I do?\" The reply came that night. \"Exactly,\" it said, underlined.",
        mark: "sore",
        gives: "thursday",
        shot: "reading a mysterious card by a window at night",
      },
      {
        label: "Accept it",
        text: "{name} put it on the fridge. A week later there was a second card. \"Same time Thursday?\"",
        mark: "sore",
        gives: "thursday",
        shot: "proudly putting a card on a refrigerator",
      },
      {
        label: "Send one to someone else",
        text: "They sent {other} a card reading \"You know what you did.\" {other} has moved out for a few days.",
        mark: "joy",
        shot: "mailing a card with a satisfied smile",
      },
    ],
    alone: "{name} never found out. All they know is that the eleven people wave now. They wave at the same time.",
    aloneGives: "thursday",
    shot: "opening a thank-you card, baffled",
  },
  // Two Homies.
  {
    id: "ladder",
    title: "The ladder",
    duo: true,
    setup: [
      "{name} and {other} aren't speaking. {name} borrowed {other}'s ladder and won't give it back. {other} has never owned a ladder.",
    ],
    choices: [
      {
        label: "Get them talking",
        text: "They talked for an hour. They've agreed it's your ladder, and that you've been difficult about it.",
        mark: "bond",
        shot: "standing united with a friend beside a ladder, both looking at the camera with disappointment",
      },
      {
        label: "Find the owner",
        text: "You knocked on every door. Everybody said it wasn't theirs, too quickly. One man asked if it had \"started again.\"",
        mark: "sore",
        gives: "ladder",
        shot: "carrying a ladder down a street where every curtain is closing",
      },
      {
        label: "Climb it",
        text: "There was a man at the top. \"Finally,\" he said, and climbed down, and went home.",
        mark: "joy",
        gives: "ladder",
        shot: "at the foot of a tall ladder as a tired man climbs down",
      },
    ],
    alone: "They made up. The ladder lives in the hallway now, leaning on nothing.",
    aloneGives: "ladder",
    shot: "arguing with a friend over a ladder",
  },
  {
    id: "swap",
    title: "A day in their shoes",
    duo: true,
    setup: [
      "{name} and {other} swapped lives for a day, to learn empathy. By noon {other} had cleaned {name}'s place, paid a bill, and made a friend. {name} would like to stop.",
    ],
    choices: [
      {
        label: "Make them finish the day",
        text: "At dinner they each said what they'd learned. {other} learned patience. {name} learned that {other} has a second blanket.",
        mark: "bond",
        shot: "at dinner with a friend, wrapped in a stolen blanket",
      },
      {
        label: "Call it off",
        text: "They swapped back. {name}'s mother called that evening and asked for the other one.",
        mark: "sore",
        shot: "holding out a phone to a friend with great reluctance",
      },
      {
        label: "Join in",
        text: "Now {name} is you. They've been at it for ten minutes. They keep sighing and picking up a phone. It's very good.",
        mark: "joy",
        shot: "slumped on a couch doing an impression of someone looking at a phone",
      },
    ],
    alone: "Nobody told them to stop, so they haven't. {other} answered to \"{name}\" today without looking up.",
    shot: "wearing a friend's clothes, which do not fit",
  },
  {
    id: "secret",
    title: "Don't tell {other}",
    duo: true,
    setup: [
      "{name} is planning a surprise for {other} and has told everyone. That includes {other}, who was asked to keep it quiet.",
    ],
    choices: [
      {
        label: "Go through with it",
        text: "{other} organized the chairs, let everybody in, stepped outside, came back, and screamed. {name} cried. It was the best acting any of you had seen.",
        mark: "bond",
        shot: "at a surprise party where the guest of honor is overacting with shock",
      },
      {
        label: "Cancel it",
        text: "{name} told {other} it was off. {other} was devastated. \"I'd worked so hard on it,\" they said.",
        mark: "sore",
        shot: "taking down balloons beside a devastated friend",
      },
      {
        label: "Plan a second surprise",
        text: "This one is so secret that {name} doesn't know it either. Nothing has happened yet. Everyone is terrified.",
        mark: "joy",
        shot: "whispering conspiratorially while everyone behind looks nervous",
      },
    ],
    alone: "The party happened. {name} was late. {other} had to surprise themself.",
    shot: "holding balloons behind their back very badly",
  },
  // The ones that remember.
  {
    id: "denise-jury",
    title: "Mail for Denise",
    needs: ["denise"],
    setup: ["There's a letter for Denise. It's jury duty. Denise is a traffic cone."],
    choices: [
      {
        label: "Send her",
        text: "They made her foreman. She said nothing for three days, and one by one everybody came around.",
        mark: "proud",
        shot: "in a courtroom gallery, beaming at a traffic cone in the jury box",
      },
      {
        label: "Say she's moved",
        text: "They asked where. {name} panicked and said, \"Lane two.\"",
        mark: "joy",
        shot: "on the phone sweating while a traffic cone sits nearby",
      },
      {
        label: "Go in her place",
        text: "{name} was dismissed in the first minute. The judge said, \"We were hoping for Denise.\"",
        mark: "sore",
        shot: "being escorted out of a courtroom",
      },
    ],
    alone: "Denise got herself to the courthouse. {name} has decided not to look into how.",
    shot: "at a kitchen table reading an official letter aloud to a traffic cone",
  },
  {
    id: "denise-missing",
    title: "The flyer",
    needs: ["denise"],
    setup: ["There's a flyer on the lamppost. MISSING. It's a photo of Denise. She looks younger in it."],
    choices: [
      {
        label: "Take the flyer down",
        text: "{name} took it down. In the morning there was a new one. The photo was of {name}, taking it down.",
        mark: "sore",
        shot: "caught in a camera flash while pulling a flyer off a lamppost",
      },
      {
        label: "Call the number",
        text: "It rang in the next room.",
        mark: "sore",
        shot: "on the phone, slowly turning to look at a closed door",
      },
      {
        label: "Give her up",
        text: "The road crew came with a small blanket. Denise is back on the overpass. {name} drives past, slowly, on Sundays.",
        mark: "bond",
        drops: "denise",
        shot: "looking out of a car window at a traffic cone on an overpass at sunset",
      },
    ],
    alone: "{name} replied to the flyer with another flyer. It says HAPPY.",
    shot: "staring at a missing poster of a traffic cone",
  },
  {
    id: "boat-bell",
    title: "The bell",
    needs: ["boat"],
    setup: ["The boat in the living room rang its own bell last night. {name} answered it."],
    choices: [
      {
        label: "\"Who was it?\"",
        text: "\"Wrong boat,\" said {name}.",
        mark: "joy",
        shot: "in pajamas aboard a boat in a living room, holding a bell",
      },
      {
        label: "Get in",
        text: "You both sat in it for a while. Nobody said anything. The rug looked very far away.",
        mark: "bond",
        shot: "sitting quietly in a wooden boat in a living room, looking at the rug as if it were the sea",
      },
      {
        label: "Sell it",
        text: "A man came, looked at the boat, and took off his hat. \"You brought it inside,\" he said. He wouldn't touch it. He paid you a hundred dollars to keep it.",
        mark: "proud",
        shot: "with a solemn man holding his hat before a boat in a living room",
      },
    ],
    alone: "{name} has started sleeping in the boat. They say the house is what rocks.",
    shot: "in a living room at night listening to a boat",
  },
  {
    id: "goose-staff",
    title: "New lanyard",
    needs: ["goose"],
    setup: ["The goose is back. The lanyard used to say VISITOR. It says STAFF."],
    choices: [
      {
        label: "Ask what it does here",
        text: "It opened a drawer {name} didn't know they had, filed something, and locked it.",
        mark: "sore",
        gives: "goosestaff",
        shot: "watching a goose file paperwork in a kitchen drawer",
      },
      {
        label: "Check the contract",
        text: "You signed it. It's your signature, dated the day of the goose. There's a clause about bread.",
        mark: "sore",
        gives: "goosestaff",
        shot: "holding a contract with a muddy footprint on it",
      },
      {
        label: "Give it a job",
        text: "It rearranged the kitchen by threat level. The spatula is at the top. {name} is third.",
        mark: "joy",
        gives: "goosestaff",
        shot: "standing in a line of kitchen utensils being inspected by a goose",
      },
    ],
    alone: "The goose ran a meeting. {name} took notes. The only note is \"yes.\"",
    aloneGives: "goosestaff",
    shot: "at the kitchen table across from a goose wearing a staff lanyard",
  },
  {
    id: "goose-review",
    title: "Annual review",
    needs: ["goosestaff"],
    setup: ["The goose has scheduled {name}'s annual review. {name} asked you to sit in. There are two chairs, and it took both."],
    choices: [
      {
        label: "Speak up for them",
        text: "You listed {name}'s strengths. The goose let you finish. It let the silence go on for quite a while after that.",
        mark: "bond",
        shot: "sitting on the floor in front of a goose with a clipboard",
      },
      {
        label: "Offer bread",
        text: "It slid the bread back across the table. Then it wrote something down. {name} has been moved to \"meets expectations.\"",
        mark: "proud",
        shot: "sliding a slice of bread across a desk to a stern goose",
      },
      {
        label: "Ask about the spatula",
        text: "The goose got up and closed the blinds.",
        mark: "sore",
        shot: "in a darkened room as a goose closes the blinds",
      },
    ],
    alone: "{name} went in alone. They came out with a lanyard. It says VISITOR.",
    shot: "nervous in a small chair opposite a goose at a desk",
  },
  {
    id: "nemesis-deputy",
    title: "He has a deputy",
    needs: ["nemesis"],
    setup: ["{name}'s nemesis has a deputy now. She's six. She has a whistle, and as far as {name} can tell, authority."],
    choices: [
      {
        label: "\"Wave at her\"",
        text: "She waved back right away, with both arms. The boy looked at her for a long time. Nobody's seen the whistle since.",
        mark: "joy",
        shot: "waving at a delighted small girl while a stern boy looks on, betrayed",
      },
      {
        label: "Recruit her",
        text: "She'll defect. She wants a juice, a badge, and \"protection from Marcus.\" So now {name} knows his name. It's changed things.",
        mark: "proud",
        shot: "secretly passing a juice box to a small girl on a park bench",
      },
      {
        label: "Make peace",
        text: "{name} sat down next to him and said, \"I should have waved.\" He thought about it. \"You had groceries,\" he said.",
        mark: "bond",
        drops: "nemesis",
        shot: "sitting on a curb beside a small boy, both looking at the street",
      },
    ],
    alone: "They've painted lines on the sidewalk. {name} has been going around.",
    shot: "across the street from two small children standing with folded arms",
  },
  {
    id: "vending-boss",
    title: "Under new ownership",
    needs: ["promoted", "vending"],
    setup: ["The company where {name} accidentally works has been bought. The new owner is the vending machine."],
    choices: [
      {
        label: "Ask for a raise",
        text: "It dropped a granola bar. It waited. Then it dropped another one. {name} had to go and stand in the stairwell.",
        mark: "fed",
        shot: "in an office stairwell emotionally clutching two granola bars",
      },
      {
        label: "Bring up the ninth snack",
        text: "The whole machine dimmed. Then, one letter at a time: I KNEW. Then: IT'S OK.",
        mark: "bond",
        gives: "forgiven",
        drops: "vending",
        shot: "with a palm against the glass of a softly glowing vending machine",
      },
      {
        label: "Quit for good",
        text: "{name} fed it a resignation letter. It came back out. They tried it the other way up. It came back out.",
        mark: "tired",
        shot: "trying to insert a letter into a vending machine over and over",
      },
    ],
    alone: "{name}'s first meeting with the new owner lasted an hour. Neither of them spoke. They were both humming.",
    shot: "in a boardroom where a vending machine sits at the head of the table",
  },
  {
    id: "phil-meets",
    title: "Phil wants to meet",
    needs: ["phil"],
    setup: ["Phil, from the group chat, would like to meet up. Nobody knows who Phil is. {name} asked around. They were asked not to ask around."],
    choices: [
      {
        label: "Meet him",
        text: "Phil brought a folder. It's everything {name} has ever said in the chat, which is \"hi.\" He's had it bound.",
        mark: "bond",
        shot: "in a diner booth as an ordinary man slides a leather-bound folder across the table",
      },
      {
        label: "Send {other} instead",
        text: "{other} went as {name}. Phil sent somebody as Phil. By all accounts they got on very well.",
        mark: "joy",
        shot: "watching a diner from behind a hedge with binoculars",
      },
      {
        label: "Leave the chat",
        text: "\"{name} has left.\" \"Phil has left.\" The chat is still going.",
        mark: "sore",
        drops: "phil",
        shot: "staring at a phone that keeps lighting up",
      },
    ],
    alone: "{name} didn't reply. Phil wrote, \"No worries, saw you at the store anyway.\"",
    shot: "waiting alone at a diner table set for two",
  },
  {
    id: "buyer",
    title: "Delivery",
    needs: ["sold"],
    setup: ["The buyer has come to collect {name}. He's brought a crate, two men, and a plaque."],
    choices: [
      {
        label: "Read the plaque",
        text: "\"Untitled (Would Not Stop Talking).\" {name} read it twice. \"It's fair,\" they said.",
        mark: "calm",
        gives: "loan",
        drops: "sold",
        shot: "reading a small brass plaque next to an open wooden crate",
      },
      {
        label: "Negotiate",
        text: "{name} is now on permanent loan to themself. They're required to be dusted twice a year.",
        mark: "proud",
        gives: "loan",
        drops: "sold",
        shot: "being gently dusted with a feather duster in their own living room",
      },
      {
        label: "Offer Denise instead",
        needs: "denise",
        text: "The buyer walked around Denise once, slowly. \"Finally,\" he said. \"Something with restraint.\"",
        mark: "sore",
        drops: "sold",
        gives: "loan",
        shot: "watching an art collector fall in love with a traffic cone",
      },
    ],
    alone: "{name} climbed into the crate to see what it was like. It was good. They had to be asked twice to come out.",
    shot: "being measured for a wooden crate by an art collector",
  },
  {
    id: "sign-war",
    title: "The lamination",
    needs: ["landlord"],
    setup: ["The war of the signs has reached the second floor. Mr. Pell's latest is the size of a door. It says I CAN DO THIS FOREVER."],
    choices: [
      {
        label: "Buy a laminator",
        text: "{name} laminated a sign, then a leaf, then a sandwich. They've forgotten about Mr. Pell. They've never been this calm.",
        mark: "calm",
        shot: "blissfully surrounded by laminated objects including a sandwich",
      },
      {
        label: "Surrender",
        text: "You put up a small paper sign. OK. An hour later, taped under it, handwritten, not laminated: \"thank you. it's just me up here.\"",
        mark: "bond",
        drops: "landlord",
        shot: "having tea in a stairwell with an elderly landlord",
      },
      {
        label: "Send in the goose",
        needs: "goose",
        text: "The goose was up there ten minutes. All the signs are down. Mr. Pell has asked if it needs a job.",
        mark: "proud",
        shot: "at the bottom of a stairwell as torn signs drift down past a goose",
      },
    ],
    alone: "There's a new sign on {name}'s door. It says HAVE YOU EATEN. {name} doesn't know how to respond to that.",
    shot: "dwarfed by an enormous laminated sign in a stairwell",
  },
  {
    id: "thursday",
    title: "Thursday",
    needs: ["thursday"],
    setup: ["It's Thursday. {name} is by the door with their coat on. They don't know why. There's a car outside with eleven people in it."],
    choices: [
      {
        label: "Get in the car",
        text: "They drove for an hour, all of them singing. Then they dropped {name} home. \"Same again next week,\" they said. {name} knew every word.",
        mark: "bond",
        drops: "thursday",
        shot: "singing in a car crammed with eleven cheerful strangers",
      },
      {
        label: "Ask what this is",
        text: "The driver rolled down the window. \"It's better if you don't,\" she said, warmly, and gave {name} a hat.",
        mark: "joy",
        shot: "wearing an unexplained ceremonial hat on a doorstep",
      },
      {
        label: "Stay home",
        text: "The car waited a while. Then all eleven of them got out and sat on the lawn. They'd brought sandwiches. It was actually very nice.",
        mark: "fed",
        shot: "having a picnic on a lawn with eleven cheerful strangers",
      },
    ],
    alone: "{name} went. They're home now. They've brushed their hair. They won't be taking questions.",
    shot: "waiting by a front door in a coat, looking at a crowded car outside",
  },
  {
    id: "ghost-lease",
    title: "The tenant",
    needs: ["ghost"],
    setup: ["The ghost has stopped paying rent. {name} has drafted an eviction notice and is waiting up to serve it."],
    choices: [
      {
        label: "Wait up with them",
        text: "At 3 a.m. {name} stood up, asleep, walked to the kitchen, took the notice, read it, and said, \"This is unbelievable.\"",
        mark: "joy",
        shot: "sleepwalking in a kitchen while reading an eviction notice",
      },
      {
        label: "Offer it a payment plan",
        text: "It countered. {name} now owes the ghost two hundred dollars. It has a very good lawyer, and the lawyer has {name}'s handwriting.",
        mark: "sore",
        shot: "at a candlelit kitchen table negotiating with an empty chair",
      },
      {
        label: "Let it stay for free",
        text: "\"It's been good company,\" said {name}. In the morning the cereal bowl had been washed.",
        mark: "bond",
        drops: "ghost",
        shot: "at breakfast smiling at a clean bowl across the table",
      },
    ],
    alone: "The ghost moved out. It left a review. Two stars. \"Landlord wanders around at night.\"",
    shot: "sitting in a dark kitchen holding a legal document",
  },
];

/** Where new ones go: jokes that need an old joke here, strange ones in ladder.ts, people in personas.ts. */
export const ARCS: Arc[] = [...ORIGINALS, ...PERSONA_ARCS, ...LADDER, ...SAGAS, ...MOMENTS];

export const ARC_BY_ID = new Map(ARCS.map((arc) => [arc.id, arc]));

/** The last word. How this particular Homie took it. */
export const KICKERS: Record<string, string[]> = {
  Lazy: ["{name} did all of this sitting down.", "{name} would like the rest of the day off. It's 9 a.m.", "{name} has asked if next time it could happen closer to the couch."],
  Social: ["{name} has told nine people. Two of them were there.", "{name} is telling it again. It's longer now, and there's a horse."],
  Impulsive: ["{name} would do it again. They're putting their shoes on.", "{name} says they've learned nothing, and to stand back."],
  Kind: ["{name} sent a thank-you note to everyone involved, including the stairs.", "{name} feels bad for the door."],
  Stubborn: ["{name} maintains they were right. Nobody had said otherwise.", "{name} isn't apologizing, and has begun not apologizing louder."],
  Curious: ["{name} has follow-up questions. They're numbered.", "{name} touched it. They said they wouldn't, and they touched it."],
  Strange: ["{name} says this is the second time it's happened. They won't discuss the first.", "{name} nodded, as if a voice had finished speaking."],
  Gentle: ["{name} closed the door very quietly, so it wouldn't feel blamed.", "{name} whispered \"sorry\" to nobody, and meant it."],
  Bold: ["{name} is calling it a win, to a man at the bus stop.", "{name} signed something on the way out. An autograph. Nobody had asked."],
  Shy: ["{name} watched most of it through a coat.", "{name} was very brave, and then lay down."],
  Grumpy: ["{name} would like it noted that they didn't enjoy the good part either.", "{name} smiled once. They've asked you to leave that out."],
  Dreamy: ["{name} missed the middle, and has filled it in. There's a lake.", "{name} was thinking about something else the whole time. It was also about a lake."],
};

export const HUNGRY = ["Also, {name} would like a sandwich. It's unrelated.", "Through all of this, {name}'s stomach has been making its own statement."];
export const SLEEPY = ["{name} fell asleep during your last sentence.", "{name} has been awake for this against medical advice from {name}."];

/** People to call when no other Homie lives here. */
export const NEIGHBORS = ["Mrs. Okafor", "the mail carrier", "Dale from downstairs", "a man named Terrence", "the other Terrence"];
