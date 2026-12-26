import { arc, type Row } from "./build";
import type { Arc } from "./types";

type Episode = [title: string, setup: string, shot: string, choices: Row[], alone: string];

/** A story in ten parts. A Homie gets the parts in order, and finishes one story before starting the next. */
function saga(key: string, name: string, episodes: Episode[]): Arc[] {
  return episodes.map(([title, setup, shot, choices, alone], index) => ({
    ...arc(`${key}-${index + 1}`, title, setup, shot, choices, alone),
    saga: { key, name, part: index + 1 },
  }));
}

const JOB = saga("job", "The Job", [
  ["Hired", "{name} went into an office to use the bathroom. They've been hired. They start Monday. Nobody's said as what.", "in an office lobby being handed a lanyard", [
    ["Ask what the job is", "sore", "\"We don't do that here,\" said a woman named Pat, kindly.", "being gently hushed by a kind office worker"],
    ["Take the lanyard", "proud", "It has their photo on it already. In the photo they're wearing the lanyard.", "studying a lanyard photo with suspicion"],
    ["Find the bathroom", "calm", "It's for employees only. So that worked out.", "walking proudly toward an office bathroom door"],
  ], "{name} has a desk now. There's a plant on it that's been there longer than the company."],
  ["First day", "{name} has been given a login, a stapler, and a meeting. The meeting is about the meeting.", "at a long meeting table holding a stapler", [
    ["Take notes", "tired", "The notes say \"circle back\" eleven times. Nobody's said what to.", "frowning at a notepad in a meeting"],
    ["Say something", "proud", "{name} said \"synergy.\" A man wrote it down and left to tell someone.", "speaking in a meeting as a man hurries out with a notebook"],
    ["Staple things", "joy", "They stapled the agenda to the next agenda. That's how it's done now.", "stapling papers with great focus"],
  ], "They sent one email. It said \"Thanks.\" It got forty replies. All of them said \"Thanks.\""],
  ["The printer", "The printer on floor three hasn't worked for as long as anyone remembers. {name} turned it off and on.", "beside an old office printer that has lit up", [
    ["Take the credit", "proud", "There's been a cake. The cake said IT WORKS. Nobody had ordered it.", "being presented a cake beside a printer"],
    ["Stay humble", "bond", "Pat cried a little. She's had a document waiting in there since her first week.", "comforting a tearful coworker holding a warm printout"],
    ["Read what it prints", "calm", "It printed four hundred pages of things people gave up on. One's a resignation. It's lovely.", "reading from a huge stack of printouts"],
  ], "They've been named Head of Printer. It comes with a key. The key doesn't fit the printer."],
  ["Promoted", "{name} has been promoted. They still don't know what the company makes. Today they asked their boss. Their boss went pale and promoted them again.", "in an office being handed a second promotion by a pale boss", [
    ["Ask the boss's boss", "sore", "He's on a boat. He's been on it since the question last came up.", "looking at a framed photo of a man on a distant boat"],
    ["Check the warehouse", "calm", "There's a warehouse. It's full of boxes. The boxes are full of smaller lanyards.", "opening a box of tiny lanyards in a warehouse"],
    ["Stop asking", "proud", "They've been made Vice President of Not Asking. It's the biggest department.", "at a big desk with a brass nameplate"],
  ], "{name} has an office with a door now. Behind the door is another, nicer door."],
  ["The retreat", "The company's on a retreat in the woods. There was a trust fall. {name} fell. Nobody caught them, as a learning.", "lying on the forest floor surrounded by coworkers taking notes", [
    ["Learn from it", "sore", "The learning went on a big pad. It says CATCH. They'll roll it out next quarter.", "looking at a flip chart in the woods"],
    ["Catch the next one", "bond", "It was Pat. She'd never been caught before. She's asked to go again.", "catching a delighted coworker in the woods"],
    ["Go for a walk", "calm", "They found the last retreat. Six people from accounts, living well. They don't want to be found.", "discovering a cozy camp of office workers in the forest"],
  ], "{name} built the tallest spaghetti tower. They've been asked to see if it scales."],
  ["The numbers", "{name} has to present the quarter. They made the slide in the elevator. It's one arrow, going up.", "presenting a slide with a single upward arrow", [
    ["Explain the arrow", "proud", "\"It's going up,\" said {name}. Nine people stood and clapped. One asked what it was. He doesn't work here anymore.", "pointing at an arrow as a boardroom applauds"],
    ["Add a second arrow", "mess", "It went down. Somebody fainted. They've taken {name}'s clicker for now.", "beside a slide with a downward arrow as someone faints"],
    ["Skip to questions", "joy", "There was one. \"Can we get the arrow in blue?\" They can.", "taking a question from a raised hand in a boardroom"],
  ], "The arrow's been framed in the lobby. Visitors are asked not to touch it."],
  ["Lunch", "A man from another company took {name} to lunch. His company doesn't know what it makes either. He wanted to know if {name}'s does.", "at a restaurant table across from a nervous man in a suit", [
    ["Bluff", "proud", "\"You'd love to know,\" said {name}. He would. He paid for lunch and looked at the ceiling a lot.", "leaning back confidently at a lunch table"],
    ["Admit it", "bond", "They shook hands for a long time. He's the first person {name} has told.", "in a long heartfelt handshake over lunch"],
    ["Ask what he thinks", "joy", "\"Lanyards?\" he said. They both laughed. Then neither of them did.", "two people at lunch slowly ceasing to laugh"],
  ], "{name} got a job offer from the rival. It's the same job. They assume."],
  ["The founder", "There's a portrait of the founder in the lobby. Today {name} noticed that it blinks. It's a window. He's been in there the whole time.", "staring at a lobby portrait that is actually a man behind a frame", [
    ["Ask him", "calm", "\"I started it to find out,\" he said. \"Then it got busy.\"", "talking to an old man through a picture frame"],
    ["Bring him a coffee", "bond", "He hasn't had one since the portrait went up. He's signed everything over to {name}, on a napkin.", "passing a coffee through a picture frame"],
    ["Close the curtain", "sore", "There's a small curtain. He thanked them. He'd been holding that smile since the nineties.", "drawing a little curtain across a portrait"],
  ], "{name} waved at the portrait. It waved back, and then pretended it hadn't."],
  ["In charge", "{name} runs the company. Their first act was to ask everyone, at once, what it makes. Someone at the back put up a hand.", "at a podium before a crowd of office workers with one hand raised", [
    ["Call on him", "joy", "\"Is it Friday?\" It was. They've all gone home.", "alone at a podium in an emptying hall"],
    ["Take a vote", "proud", "It's lanyards, by a landslide. So now it is. Sales are up.", "counting raised hands in a hall"],
    ["Leave it a mystery", "calm", "The share price doubled. Mystery's the product. It always was.", "shrugging serenely at a podium"],
  ], "{name} has the big chair. It goes up and down. They've been in a meeting about it all afternoon, alone."],
  ["Monday", "{name} handed in their notice, to themself, and accepted it with regret. There's a cake. This one they ordered.", "in an office holding a cake and a cardboard box", [
    ["Give a speech", "proud", "\"I never knew what we did here,\" said {name}, \"but we did it.\" Pat started the clapping. It's still going.", "giving a farewell speech to applauding coworkers"],
    ["Keep the lanyard", "bond", "They let them. In the photo, now, they're waving.", "looking fondly at a lanyard"],
    ["Use the bathroom", "calm", "It's what they came in for. It was as nice as they'd hoped.", "leaving an office bathroom looking fulfilled"],
  ], "{name} walked out through the lobby. The arrow was still going up."],
]);

const BAND = saga("band", "The Band", [
  ["One song", "{name} has started a band. They have one song. It's forty seconds long, and it's about a door.", "in a garage with a guitar facing a door", [
    ["Hear it", "joy", "It's good. That's the problem. Now there's going to be a second rehearsal.", "playing guitar in a garage with total sincerity"],
    ["Join", "bond", "You're on triangle. {name} says not to overplay.", "handing over a triangle with great seriousness"],
    ["Ask about the door", "calm", "\"It's not really about the door,\" said {name}, and looked at the door.", "gazing at a garage door, guitar in hand"],
  ], "{name} rehearsed alone in the garage. The neighbors asked for it again. It was the only way to hear the end."],
  ["The name", "The band needs a name. {name} wants Soup. The drummer wants The Soups. The drummer is a metronome.", "in a garage arguing with a metronome on a stool", [
    ["Back {name}", "proud", "It's Soup. The metronome ticked through the whole vote. You're calling that a yes.", "raising a hand beside a ticking metronome"],
    ["Back the drummer", "sore", "{name} says that's the last time the metronome gets a say. It's kept perfect time ever since, out of spite.", "glaring at a metronome"],
    ["Suggest Door", "joy", "They went quiet. \"That's the album,\" said {name}.", "struck by inspiration in a garage"],
  ], "It's Soup. There's a logo. It's a drawing of a bowl, or a hat."],
  ["First gig", "Soup's first gig is at a furniture store. The crowd is a couple testing a mattress. They didn't know.", "playing guitar in a furniture store beside a couple on a mattress", [
    ["Play the song", "proud", "They played it eleven times. The couple bought the mattress to make it stop. The store's booked them through spring.", "performing to a couple hurriedly buying a mattress"],
    ["Take a request", "joy", "The man asked for something slower. They played the song slower. It's about a different door now.", "playing slowly and soulfully among sofas"],
    ["Sell merch", "fed", "There's one shirt. {name} was wearing it. They sold it and played the encore in a bath towel from aisle six.", "playing guitar in a bath towel in a furniture store"],
  ], "The store manager cried at the bridge. There isn't a bridge. He's going through something."],
  ["The second song", "{name} has written a second song. It's the first song backward. They say it took everything they had.", "exhausted in a garage holding sheet music upside down", [
    ["Call it genius", "proud", "A critic agrees. He's twelve and writes for the school paper, but he was very firm.", "being interviewed by a serious child with a notepad"],
    ["Say it's the same", "sore", "\"It's about leaving,\" said {name}. \"The first one's about arriving.\" You hadn't known that. Now you can't unhear it.", "explaining a song with wounded dignity"],
    ["Request a third", "tired", "They went into the garage for a week. They came out with the first song, slightly to the left.", "emerging from a garage unshaven and blinking"],
  ], "Soup has a double album. It's eighty seconds."],
  ["The manager", "A manager in a shiny jacket wants to sign Soup. He has a vision. In the vision there are four of them, and none of them are {name}.", "in a garage facing a man in a shiny jacket", [
    ["Hear him out", "sore", "In his version the door's a window. {name} stood up so slowly that he apologized before they'd finished.", "rising slowly from a stool as a man in a shiny jacket backs away"],
    ["Sign anyway", "mess", "They signed \"No.\" He's framed it. He says it's the boldest signature he's ever seen.", "signing a contract with a flourish"],
    ["Let the drummer decide", "joy", "It ticked. He waited for more. That was four hours ago, and he's started nodding along.", "watching a man in a shiny jacket nod to a metronome"],
  ], "{name} manages Soup themself. They take ten percent, give it back, and thank themself."],
  ["On tour", "Soup is on tour. It's the same furniture store, but they went the long way.", "driving a small van with a metronome in the passenger seat", [
    ["Ride along", "bond", "You stopped for snacks twice. {name} signed a receipt for the cashier. She hadn't asked. She kept it, though.", "signing a receipt at a gas station counter"],
    ["Read the map", "tired", "The map's of the store. You've been through bedding three times, in a van.", "squinting at a store map inside a van"],
    ["Sleep in the van", "calm", "You woke up in the parking lot. {name} was already on stage. The mattress couple had come back, with friends.", "waking in a van outside a furniture store"],
  ], "The tour's sold out. It's a small store. Somebody's cousin had to stand in lamps."],
  ["Differences", "The metronome has left the band. It said nothing. It just stopped, in the middle of the song, at the best part.", "holding a guitar and staring at a still metronome", [
    ["Wind it up", "bond", "It came back in on the beat. {name} didn't look at it. But they played the rest a little warmer.", "playing guitar beside a ticking metronome, not looking at it"],
    ["Replace it", "sore", "The new one's digital. It's perfect, and nobody likes it. It knows.", "frowning at a small digital metronome"],
    ["Go solo", "mess", "Without a beat the song took nine minutes. Parts of it were jazz. A man left a dollar and a note that said \"sorry.\"", "playing guitar alone on a sidewalk looking lost"],
  ], "They've made up. The metronome gets a solo now. It's the same as the rest, but everyone else stops."],
  ["The hit", "The door song is a hit. It's being played in elevators. {name} rode one all day to hear it, and it's a version by somebody else.", "in an elevator listening to the ceiling speaker", [
    ["Be happy for them", "sore", "\"I'm thrilled,\" said {name}, pressing every button.", "pressing all the buttons in an elevator"],
    ["Find who did it", "joy", "It's the furniture store manager. He recorded it in the bath. He's doing very well. He sent a lamp.", "unwrapping a lamp with a gift tag"],
    ["Record it properly", "proud", "They did it in one take. The engineer asked if that was all of it. \"That's all there is,\" said {name}. He took his headphones off for a minute.", "in a recording booth as an engineer removes his headphones"],
  ], "{name} heard it at the dentist. They mouthed along. The dentist asked them to stop, and then asked them to go on."],
  ["The reunion", "Soup broke up on Tuesday. The reunion's tonight. Tickets are four times the price.", "on a small stage under a banner reading REUNION", [
    ["Go", "joy", "They played the hit. Then, for the fans who'd been there since Monday, the hit.", "performing to a small ecstatic crowd"],
    ["Stand at the front", "bond", "{name} pointed at you during the door part. Everyone turned around. You've never been so proud of a door.", "pointing into a crowd from a stage"],
    ["Sell the triangle", "fed", "A collector gave you sixty dollars and wept. You bought everyone dinner. The triangle's under glass now, slightly out of tune.", "at a long dinner table raising a glass"],
  ], "They did three encores. People stayed for all of them. It was a hundred and twenty seconds in total."],
  ["The plaque", "Soup is in the hall of fame. It's a hall at the furniture store, and it's mostly the way to the restrooms, but there's a plaque.", "in a store hallway beside a small brass plaque", [
    ["Read the plaque", "proud", "SOUP, it says. THEY HAD ONE SONG. {name} has asked for the comma to be bigger.", "inspecting a brass plaque closely"],
    ["Play it one last time", "calm", "{name} played it for the couple, on their mattress, in their home. Nobody remembers agreeing to that. It was the best it's ever sounded.", "playing guitar softly in a stranger's bedroom doorway"],
    ["Ask what's next", "joy", "\"A second door,\" said {name}. The metronome started up by itself.", "looking at a second door with wonder"],
  ], "{name} put the guitar away. The song's still in the house. It's in the walls now."],
]);

const GERALD = saga("gerald", "Gerald", [
  ["The briefcase", "There's a pigeon on the windowsill with a small briefcase. It's been there since nine. {name} thinks it's waiting for them.", "looking at a pigeon with a tiny briefcase on a windowsill", [
    ["Let it in", "bond", "It walked to the table and opened the case. There's a contract and half a cracker. {name} is reading the contract.", "reading a tiny contract beside a pigeon on a table"],
    ["Offer bread", "fed", "It looked at the bread, and then at {name}, the way you'd look at somebody who offered you bread in a meeting.", "holding out bread to an unimpressed pigeon"],
    ["Close the blind", "sore", "It knocked. It's got a little knocker.", "flinching at a window blind"],
  ], "{name} signed. They don't know what. The pigeon shook their finger."],
  ["Nine o'clock", "The pigeon's name is Gerald. It's on the briefcase. He and {name} are in business now. So far the business is that Gerald comes at nine.", "at a kitchen table across from a pigeon with a briefcase", [
    ["Ask what they sell", "calm", "Gerald opened the case. Today it's a button and a receipt. {name} says margins are good.", "examining a button from a tiny briefcase"],
    ["Make him a desk", "bond", "It's a shoebox. He's turned it to face the window. He's not happy with the light, but he's stopped saying so.", "presenting a shoebox desk to a pigeon"],
    ["Be late", "sore", "{name} got in at 9:04. Gerald looked at the clock, and then didn't look at anything for the rest of the day.", "arriving at a table where a pigeon faces the wall"],
  ], "They had a working lunch. It was seeds. {name} says they got a lot done."],
  ["The first client", "Gerald has brought in a client. It's a squirrel. It won't sit down, and it keeps looking at the door.", "at a table with a pigeon and a jittery squirrel", [
    ["Take the meeting", "proud", "The squirrel paid up front, in acorns, and left through the wall. Gerald says that's how they are in that sector.", "counting acorns on a table beside a pigeon"],
    ["Ask what it needs", "calm", "Nobody knows. Gerald nodded through the whole thing. Afterward he had to lie down in the shoebox.", "beside a pigeon lying down in a shoebox"],
    ["Offer it a nut", "fed", "Gerald put a wing over his eyes. You don't offer. They bring their own. You've set the firm back a year.", "holding out a nut as a pigeon covers its eyes"],
  ], "There's an acorn in the petty cash. {name} has written it down as \"one (1) acorn.\""],
  ["Expansion", "There are forty pigeons on the roof. Gerald's been hiring. None of them have briefcases. A few have lunch bags.", "on a rooftop addressing rows of pigeons", [
    ["Give a speech", "proud", "{name} said a few words about the year ahead. The pigeons took off as one. Gerald says that's a yes. It was a car door.", "giving a speech as pigeons take flight"],
    ["Learn their names", "tired", "They're all Gerald. He was against it, but it was easier for payroll.", "consulting a clipboard among identical pigeons"],
    ["Order more shoeboxes", "mess", "The hallway's an open-plan office. There's a pigeon on the coats who says he's facilities.", "in a hallway lined with shoeboxes and pigeons"],
  ], "Gerald's put up an organization chart. {name} is on it, near the bottom, next to a drawing of bread."],
  ["The audit", "A crow has come to look at the books. He's been through all of them. He's kept one.", "at a table as a crow inspects a tiny ledger", [
    ["Stay calm", "calm", "The crow found one acorn, written down twice. Gerald hasn't blinked since. Pigeons can do that. It isn't good for them.", "sitting very still beside an unblinking pigeon"],
    ["Bribe it", "mess", "You offered the crow a shiny spoon. He's taken the spoon and reported you. That's why they use crows.", "watching a crow fly off with a spoon"],
    ["Blame the squirrel", "joy", "Everyone did. It's the first thing the roof's agreed on. The squirrel's left town with a nut that wasn't his.", "pointing off into the distance with a pigeon and a crow"],
  ], "They passed. The crow shook Gerald's wing and took a teaspoon on the way out. It's in the report."],
  ["The statue", "The firm's had its best quarter. Gerald wants to put something back into the community. He's commissioned a statue, for pigeons to sit on.", "in a park beside a statue under a sheet", [
    ["Pose for it", "proud", "It's {name}, in bronze, looking at the horizon. The pigeons have been all over it. Gerald says there's no higher honor. It doesn't look like an honor.", "beside a bronze statue of themself covered in pigeons"],
    ["Suggest a bench", "calm", "Gerald looked at you for a long time. A bench is for people. He's started to wonder whose side you're on.", "being stared at by a pigeon in a park"],
    ["Go to the unveiling", "joy", "Gerald pulled the sheet off with his beak. It took forty minutes. Nobody helped. You don't help.", "watching a pigeon tug a sheet off a statue"],
  ], "The statue's of Gerald. It's life-size. A dog walked off with it."],
  ["The offer", "A seagull from the coast wants to buy the firm. He's loud, he's brought his own chips, and he keeps calling Gerald \"Gary.\"", "at a kitchen table with a pigeon and a loud seagull eating chips", [
    ["Hear the number", "sore", "It's a lot of chips. Gerald wouldn't look at them. {name} looked at them for both of them.", "eyeing a pile of chips beside a dignified pigeon"],
    ["Walk out", "proud", "{name} and Gerald left together. It was their own kitchen, so they stood in the hall until he'd gone. It took a while. He ate first.", "standing in a hallway with a pigeon, waiting"],
    ["Correct the name", "bond", "\"It's Gerald,\" said {name}. Gerald stood a little closer after that. Not touching. But closer.", "standing firm beside a pigeon facing a seagull"],
  ], "They turned it down. The seagull took the chips back, and the bowl, and shouted at a bin on the way out."],
  ["Gerald's day off", "Gerald didn't come at nine. It's ten. {name} is on the windowsill with the briefcase, in case anyone asks.", "sitting on a windowsill holding a tiny briefcase", [
    ["Cover for him", "bond", "{name} took his calls. They were all coos. {name} said \"leave it with me\" eleven times and wrote down \"coo.\"", "taking notes at a window as pigeons line up"],
    ["Go and look", "calm", "He was in the park, by the fountain, with his feet in. No briefcase. He saw you see him. Neither of you will ever mention it.", "spotting a pigeon paddling in a fountain"],
    ["Open the briefcase", "sore", "There's a photo in the lid. It's {name}, on the first day, holding the bread. He kept it.", "looking into a tiny open briefcase, moved"],
  ], "Gerald came in at noon with wet feet and worked till dark. He left a seed on {name}'s side of the table."],
  ["The big deal", "It's the biggest deal the firm's ever done. Everyone's at the table: the squirrel, the crow, a duck nobody invited. Gerald has slid the briefcase over to {name}. He wants them to close.", "at a table with a pigeon, squirrel, crow and duck, a tiny briefcase before them", [
    ["Open it slowly", "proud", "It's the button. The room gasped. The duck signed first.", "revealing a button from a briefcase to astonished animals"],
    ["Say nothing", "calm", "{name} let the silence do it. After a minute the squirrel cracked. Then it cracked a nut. Then it signed.", "sitting in confident silence across from a squirrel"],
    ["Look at Gerald", "bond", "He nodded, once. {name} has had praise before, but never from the top of a toaster.", "exchanging a nod with a pigeon on a toaster"],
  ], "It's done. Nobody knows what was sold. The duck seems to think he owns the hallway. Legal's looking at it."],
  ["Going south", "Gerald's retiring. He's going south. He came at nine, one last time, without the briefcase. He's left it on the sill.", "at a window with a pigeon, a tiny briefcase between them", [
    ["Shake his wing", "bond", "He let {name} do it properly this time. Then he walked to the edge, the way he always does. He's never once flown out. He takes the stairs.", "shaking a pigeon's wing at a window"],
    ["Give him the bread", "fed", "From the first day. {name} had kept it. Gerald ate it, in front of everyone. It was eleven months old. That's how much he thinks of them.", "offering an old piece of bread to a pigeon"],
    ["Keep the firm going", "proud", "{name} sat on the sill at nine the next morning. At one minute past, a very small pigeon landed, with a very small briefcase, and a note. It said \"Coo.\"", "greeting a tiny pigeon with a tinier briefcase"],
  ], "The briefcase is on the shelf. {name} opens it sometimes. The button's still in there. He left the button."],
]);

const TOAST = saga("toast", "The Restaurant", [
  ["Opening night", "{name} has opened a restaurant in the living room. It serves toast. The menu's a card that says \"Yes.\"", "in an apron beside a candlelit coffee table", [
    ["Order the toast", "fed", "It came on a plate under a bowl. {name} lifted the bowl. It's toast. They stayed for your first bite.", "lifting a bowl off a plate of toast with ceremony"],
    ["Ask for the specials", "sore", "\"The special is that there's toast,\" said {name}, and lit a candle at you.", "lighting a candle pointedly"],
    ["Book a table", "joy", "There's one table. It's the coffee table. You're booked for now. You've been asked to arrive again.", "checking a reservation book at a living room door"],
  ], "One cover tonight. It was {name}. They say the service was attentive, almost too attentive."],
  ["The critic", "A food critic has come in. She's ordered the toast. She's looked at it for six minutes and written one word.", "watching a critic study a slice of toast at a coffee table", [
    ["Read the word", "proud", "\"Finally.\" It's the whole review. She's left a tip and her resignation.", "reading a notepad over a critic's shoulder"],
    ["Send out more toast", "fed", "It's the same toast, back again from another angle. She clapped. She thinks it's a tasting menu.", "presenting a slice of toast at a rakish angle"],
    ["Ask if it's too brown", "sore", "{name} came out of the kitchen. They'd heard. \"It's brown on purpose,\" they said. \"That's the toast part.\"", "standing in a kitchen doorway in an apron, wounded"],
  ], "Four stars. There are only three. She brought one from home."],
  ["The waiting list", "There's a line down the street. The wait for a table is three weeks. The table is still the coffee table.", "at a front door with a rope and a long line of people", [
    ["Work the door", "tired", "You turned away a man in a tuxedo. He came back in a nicer tuxedo. You've got a list and a rope, and no idea where the rope came from.", "holding a velvet rope at an apartment door"],
    ["Add a table", "sore", "You brought in a stool. {name} had it removed. \"It changes the room,\" they said. It's the hallway.", "carrying a stool away under a stern gaze"],
    ["Jump the line", "joy", "You live here. You were still asked to wait at the bar. The bar's the windowsill. There's a man on it who's been there since Tuesday. He's lovely.", "sitting on a windowsill beside a cheerful stranger"],
  ], "Somebody proposed at table one. She said yes, to the toast. He's taking it well."],
  ["The second item", "The investors want a second item. {name} has been in the kitchen for two days. They've come out with untoasted toast.", "emerging from a kitchen with a tray holding one slice of bread", [
    ["Call it bread", "sore", "{name} put down the tray. \"It's toast,\" they said, \"that hasn't happened yet.\"", "setting down a tray with great patience"],
    ["Try it", "fed", "It's good. It's bread. But they watched you chew, so it's the best thing you've ever eaten.", "watching someone chew with unblinking hope"],
    ["Put it on the menu", "proud", "The card says \"Yes\" and, underneath, smaller, \"Not yet.\" There's a waiting list for the second one. People like to wait for things.", "writing on a small menu card"],
  ], "It's sold out. There was only the one loaf. {name} says that's what makes it special, and also they forgot to shop."],
  ["The inspector", "A health inspector's at the door with a clipboard. He's been in the kitchen an hour. It's very quiet in there.", "outside a kitchen door listening", [
    ["Go in", "calm", "He's at the counter with a slice. He hasn't written anything. \"My mother made it like this,\" he said. He's asked for a minute.", "beside an inspector quietly eating toast"],
    ["Offer him butter", "bond", "\"There's butter?\" said the room. There'd always been butter. Nobody had asked. {name} thought you all preferred it that way.", "holding a butter dish as diners turn to stare"],
    ["Wait outside", "proud", "He gave it a perfect score, and the toaster a hug. That part's not in the report. It burned him slightly. That part is.", "watching an inspector hug a toaster"],
  ], "There's a certificate on the wall. It's next to the toaster, where the toaster can see it."],
  ["Toast Two", "A place has opened across the street. It's called Toast Two. It has chairs.", "peering through curtains at a restaurant across the street", [
    ["Go and spy", "sore", "It's nice. You had the toast. It came with a little jam. You've told {name} it was awful, and you can't stop thinking about the jam.", "sneaking out of a restaurant in sunglasses"],
    ["Tell {name}", "mess", "They put on their apron like armor and crossed the road. They came back an hour later with a jam recipe and a black eye. The eye's jam.", "returning home in an apron with jam around one eye"],
    ["Add chairs", "joy", "{name} brought out one chair. It's on a small platform, with a rope. Nobody sits in it. It's a statement.", "unveiling a single roped-off chair"],
  ], "Toast Two closed on Thursday. They'd expanded into crumpets. It was too much, too soon."],
  ["The rush", "It's the busiest night there's ever been. Thirty orders, one toaster, two slots. The toaster's started to make a noise.", "in a small kitchen facing a smoking toaster and a wall of order tickets", [
    ["Jump on the line", "tired", "You buttered for four hours. You don't remember your name. {name} calls you \"Chef\" now. So does everyone. You've decided to let it happen.", "buttering toast at speed in a busy kitchen"],
    ["Calm the toaster", "bond", "{name} talked to it, low, the way you would to a horse. It did the thirty. Then it popped, once, with nothing in it, to show it could.", "whispering to a toaster with a hand on its side"],
    ["Send people home", "sore", "Nobody left. They cheered each slice. A man held his up to the light and said \"there she is.\"", "watching diners cheer a slice of toast"],
  ], "They did forty covers. The toaster's been given tomorrow off, and a window seat."],
  ["The cookbook", "A publisher wants a cookbook. {name} has turned in the manuscript. It's one page. Step one is \"Bread.\" Step two is \"Wait.\"", "handing a single sheet of paper to a publisher", [
    ["Ask for more steps", "sore", "{name} added a third. It's \"No, longer.\" The publisher says it's changed how she lives.", "adding a line to a page under a publisher's gaze"],
    ["Write the foreword", "proud", "You wrote four pages about what the toast means to you. {name} cut it to \"They've had it.\" It's on the cover.", "editing a manuscript with a red pen"],
    ["Test the recipe", "fed", "You followed it exactly. It didn't come out like theirs. {name} looked at it, and then at you, with terrible kindness.", "looking at a plate of toast with gentle pity"],
  ], "It's a best seller. People say they couldn't put it down. It's laminated."],
  ["The star", "A man in a gray suit ate alone, said nothing, and left a small star on the coffee table. A real one. It's warm, and it hums.", "staring at a small glowing star on a coffee table", [
    ["Hang it up", "proud", "It's over the door. The whole street's lit. People are sleeping badly, and happy about it.", "hanging a glowing star above a front door"],
    ["Give it back", "calm", "You ran after him. He'd gone. There was just a second star, on the step, for whoever ran after him.", "finding a second small star on a doorstep"],
    ["Toast it", "mess", "{name} wanted to see. It went in the left slot. That's why it's always day in the kitchen now.", "shielding their eyes from a blazing toaster"],
  ], "{name} keeps the star in the bread bin. The bread hasn't gone stale since. It's also never dark in that cupboard, and the cupboard's said so."],
  ["Last orders", "{name} is closing the restaurant. It was getting in the way of the living room. Tonight's the last toast. They've made it for you.", "bringing a single plate of toast to a candlelit coffee table", [
    ["Eat it slowly", "fed", "It was warm all the way through. {name} sat down across from you. In all this time you'd never seen them sit.", "sitting at a coffee table in an apron, at rest"],
    ["Share it", "bond", "You tore it in half. {name} took the smaller half, and then, when you weren't looking, swapped.", "sharing a slice of toast by candlelight"],
    ["Ask for the recipe", "calm", "{name} leaned in. \"You have to want toast,\" they said. That's all of it. That's what was on the card.", "leaning in to share a secret over a plate"],
  ], "{name} turned the sign around. The other side says \"Yes\" as well. They'd never needed the other side."],
]);

const CASE = saga("case", "The Case", [
  ["The client", "{name} has opened a detective agency. It's the closet. Their first case walked in this morning: one sock, and no sign of the other.", "in a closet in a detective hat examining a single sock", [
    ["Hire them", "proud", "{name} looked at the sock for a long while. \"It had a partner,\" they said. You hadn't mentioned that. That's how good they are.", "holding a sock up to a bare light bulb"],
    ["Check the dryer", "sore", "\"That's where an amateur looks,\" said {name}, standing so you couldn't get to the dryer.", "blocking a dryer with folded arms"],
    ["Ask the fee", "calm", "It's a dollar a day, plus expenses. So far the expenses are a hat.", "adjusting a detective hat in a closet"],
  ], "{name} sat in the closet with the light off, thinking. They were in there an hour. It was mostly coats."],
  ["The witness", "The cat next door saw everything. {name} has had her in for questioning. She's on the good chair, and she isn't saying anything.", "interviewing a cat on an armchair under a lamp", [
    ["Play it nice", "bond", "You brought her some milk. She told you nothing, slowly, for forty minutes, and left with the milk.", "offering a saucer to an aloof cat"],
    ["Play it tough", "sore", "{name} turned the lamp on her. She lay down in it. It's the warmest she's been all week. She's asked to be questioned again tomorrow.", "aiming a desk lamp at a cat who is basking"],
    ["Follow her home", "calm", "She went under a fence, over a shed, and in through a window. She's got eleven socks in there. None of them are yours. It's bigger than you thought.", "peering through a window at a cat on a pile of socks"],
  ], "{name} has put her photo on the wall. She came by and knocked it off, looking right at them."],
  ["The stakeout", "{name} is watching the laundry room from a parked car. It's the third night. The car isn't theirs. The owner's in the back. He's started to care about the case.", "in a parked car at night with binoculars and a stranger in the back seat", [
    ["Bring coffee", "tired", "You brought three. The owner takes his with sugar. His name's Dennis. He's got the binoculars now. He's good.", "handing coffee into a parked car at night"],
    ["Take a shift", "calm", "Nothing happened for six hours. Then a light came on, and a man folded a towel. Dennis wrote it down. \"It's always the quiet ones,\" he said.", "watching a lit window from a dark car"],
    ["Go in", "mess", "You opened the dryer. It was warm. Somebody had just been there. {name} smelled the air. \"Lavender,\" they said, and went pale.", "sniffing the air in a dim laundry room"],
  ], "Dennis has gone home. He left a note in the glove box. It says \"Check the towels.\" He's thought of nothing else."],
  ["The note", "There's a note under the door. The letters are cut out of a magazine. It says STOP LOOKING. The S is from a cereal box.", "crouching to read a cut-out-letter note on a doormat", [
    ["Dust it for prints", "mess", "You used flour. There are prints all over it now. They're yours. {name} has asked where you were on the night of the sock.", "dusting a note with flour under suspicion"],
    ["Keep looking", "proud", "{name} pinned it to the wall and put on the hat. \"Now I know I'm close,\" they said. They've said it every hour since.", "pinning a note to a wall of clues"],
    ["Find the cereal box", "fed", "It's in your own kitchen, with an S cut out of it. You had a bowl while you thought about what that means.", "eating cereal beside a box with a letter cut out"],
  ], "{name} wrote back. It says NO. They cut it out of the same magazine. It took all night. The N is very good."],
  ["The receipt", "The client's been lying. There was never just one sock. There was a pair, and before that, another pair. {name} has found the receipt.", "holding up a receipt in a closet office", [
    ["Confess", "sore", "It was your sock. You'd hired them, and paid them, and lied. {name} poured two glasses of milk and drank them both.", "drinking milk grimly at a desk"],
    ["Deny it", "calm", "\"Everybody's got another pair,\" said {name}, to the window. \"Nobody ever starts with the truth.\"", "looking out a window through blinds"],
    ["Double the fee", "joy", "Two dollars a day. {name} took it. They've got a hat to think about.", "accepting two dollars with a nod"],
  ], "{name} has put the receipt in the safe. The safe's a shoe. It's the safest shoe in the house."],
  ["The chase", "{name} saw it. A flash of blue wool, going over the back fence, on somebody's foot. They're running. They've lost the hat.", "sprinting across a backyard toward a fence", [
    ["Run with them", "tired", "You went through six yards. A man at a barbecue handed you a sausage as you passed. He didn't ask. He'd been young once.", "running through a backyard past a man at a grill"],
    ["Cut them off", "proud", "You took the alley. You came out in front of them, and stopped, and so did they. It was a blue bag in a tree. It had been the whole time.", "looking up at a blue bag caught in a tree"],
    ["Get the hat", "bond", "You found it in a hedge. When {name} came back, empty-handed, you put it on them. They didn't say anything. They pulled the brim down.", "having a hat placed gently on their head"],
  ], "{name} lost them at the canal. A duck saw the whole thing. Ducks don't talk. Everybody knows that."],
  ["Off the case", "The landlord's told {name} to drop it. He says the closet's for coats. He said it very quickly, and he was wearing sandals, with nothing under them.", "facing a nervous landlord in sandals at a closet door", [
    ["Hand in the hat", "sore", "{name} put it on the table and walked out. They got as far as the stairs. Then they came back for it, because it's their hat.", "reaching back for a hat on a table"],
    ["Look at his feet", "calm", "No socks. In this weather. {name} wrote one word in the notebook and underlined it till the page gave up. The word's \"Hm.\"", "writing in a notebook while eyeing a pair of sandals"],
    ["Work it at night", "tired", "The agency's a flashlight under a blanket now. You're the lookout. You've never been so cold, or felt so alive.", "under a blanket with a flashlight and case files"],
  ], "{name} is working out of the bath. It's where they do their best thinking. The files are getting wet. It's all in their head anyway."],
  ["Lavender", "{name} has gone to see the one person who knows the laundry room. She's run the lost-and-found basket for thirty years. She's called Mrs. Abara, and she smells of lavender.", "in a laundry room meeting an elderly woman beside a wicker basket", [
    ["Ask about the sock", "calm", "She took a long time to answer. \"You want the blue one,\" she said. Nobody had told her it was blue.", "listening to an elderly woman folding laundry"],
    ["Look in the basket", "joy", "There's a glove from the seventies, a child's shoe, and a trumpet. No sock. \"The basket's for what people want back,\" she said.", "lifting a trumpet out of a lost-and-found basket"],
    ["Have the tea", "bond", "It was good tea. She showed you photos of everyone who's ever lost anything. She remembers all of them. You stayed until it was dark.", "drinking tea in a laundry room over a photo album"],
  ], "She gave {name} a key. She didn't say what it was for. She said they'd know, and went back to her folding."],
  ["The key", "The key opens the last dryer on the left. The one with the sign on it. It's been there so long that nobody reads it. It says OUT OF ORDER.", "holding a key before an old dryer with a faded sign", [
    ["Open it", "proud", "It's full. Every sock anybody ever lost, in pairs, warm, turning slowly. They hadn't been lost. They'd left.", "bathed in warm light from an open dryer full of socks"],
    ["Read the sign again", "calm", "Under the tape, in pencil, somebody's written \"Do not disturb.\" It's Mrs. Abara's handwriting. She's standing behind you.", "reading a sign as an elderly woman appears behind"],
    ["Knock first", "bond", "Something knocked back. Soft. Twice. {name} took their hat off.", "holding a hat to their chest before a dryer"],
  ], "{name} stood in front of it for an hour, with the key, and didn't. Some doors you open. Some you just know about."],
  ["Case closed", "{name} found the sock. It's happy. It's with a green one, from the third floor. Now {name} has to tell the client.", "sitting across a desk in a closet, hat in hands", [
    ["Take it well", "bond", "You said you understood. You gave {name} the one you had left, to pass along. They say it's the biggest thing a client's ever done.", "accepting a single sock with solemn respect"],
    ["Ask for it back", "sore", "{name} looked at you from under the hat. \"It's not that kind of case anymore,\" they said.", "looking out from under a hat brim"],
    ["Pay the bill", "proud", "It came to nine dollars and a hat. {name} wrote PAID on it, and CLOSED on the file, and then sat for a while with the light off.", "stamping a case file in a closet"],
  ], "The agency's still open. It says so on the closet. Tonight a single glove came in. {name} told it to sit down and start at the beginning."],
]);

const ROCKET = saga("rocket", "The Rocket", [
  ["The plan", "{name} is going to space. They've drawn it on the back of an envelope. There's an arrow, and at the end of the arrow it says \"space.\"", "holding up an envelope with an arrow drawn on it", [
    ["Ask how", "calm", "\"Up,\" said {name}, and tapped the arrow.", "tapping an envelope with certainty"],
    ["Ask why", "bond", "\"To see if it's as big as they say.\" It's the best reason you've heard for anything.", "looking up at the sky from a backyard"],
    ["Find a bigger envelope", "proud", "There's a second stage now. It's another arrow. They've started to talk about budget.", "drawing on a very large envelope"],
  ], "{name} has put the envelope on the fridge. They saluted it, and the fridge hummed. They've taken that as go."],
  ["The build", "There's a rocket in the yard. It's a water heater, two bins, and a ladder. {name} has painted a stripe on it. That's how you know it's a rocket.", "painting a stripe on a homemade rocket in a backyard", [
    ["Hold the ladder", "tired", "You held it for five hours. {name} says you're ground crew. There's a patch. It's a sticker from a banana.", "atop a ladder against a homemade rocket"],
    ["Kick the side", "sore", "It rang like a bell. Somewhere inside, something fell off. {name} wrote down \"noted\" and nothing else.", "writing on a clipboard beside a homemade rocket"],
    ["Paint a second stripe", "joy", "\"For speed,\" said {name}. They stepped back. It did look faster. A bird flew around it instead of over.", "admiring two stripes on a homemade rocket"],
  ], "The neighbors have asked what it is. {name} said \"a water feature.\" It isn't a lie yet."],
  ["The crew", "Every mission needs a crew. {name} held interviews. They've picked a tortoise called Bolt, for his experience.", "interviewing a tortoise across a garden table", [
    ["Meet Bolt", "bond", "He looked at you for a full minute and then ate part of the checklist. {name} says he's already found two errors.", "beside a tortoise chewing a sheet of paper"],
    ["Ask what he does", "calm", "He's the pilot. {name} is the commander. It means Bolt does the steering and {name} does the looking out of the window.", "pointing at a diagram while a tortoise looks on"],
    ["Apply yourself", "sore", "You didn't get it. They said it was close. It was between you and a tortoise, and it was close.", "shaking hands regretfully beside a tortoise"],
  ], "Bolt's got a helmet. It's a colander. He went straight inside it. {name} says that's him focusing."],
  ["Training", "{name} is training for zero gravity. They're on the swing, at the top, where it goes light for a second. They've been at it since six.", "at the top of a swing arc with a notebook", [
    ["Push", "tired", "You pushed for an hour. At the top of each one {name} writes something down. It's a tally of the seconds. They've got almost a minute of space.", "being pushed on a swing while taking notes"],
    ["Train Bolt", "joy", "You put him on the swing. He didn't move, and then neither did the swing. {name} says he's got perfect control.", "watching a tortoise sit motionless on a swing"],
    ["Spin the office chair", "mess", "{name} lasted nine turns and got off talking about the color blue. They'll be fine. They've been asked not to drive.", "staggering away from a spinning office chair"],
  ], "{name} ate dinner upside down on the couch, to get used to it. They got used to it. The couch didn't."],
  ["The permit", "A man from the city's come about the rocket. He's got a form. There's a box for \"garage\" and a box for \"shed.\" There's no box for this.", "beside a homemade rocket with a city official holding a clipboard", [
    ["Tick \"shed\"", "calm", "He ticked it and let out a long breath. It's a shed. If it goes to space, that's between the shed and space.", "watching an official tick a box with relief"],
    ["Tell him the truth", "bond", "He put down the pen. He wanted to be an astronaut, once. He's on the ladder now, in his tie, having a look inside.", "holding a ladder for a city official in a tie"],
    ["Offer him a seat", "joy", "There are two seats, and one's Bolt's. He looked at the tortoise. The tortoise looked at him. He said he'd take the next one.", "between a city official and a tortoise in a colander"],
  ], "The permit's in the window. It says SHED (TALL). He stamped it twice. He didn't have to."],
  ["Fuel", "The rocket needs fuel. {name} has done the math. It's four hundred bottles of soda and one mint. They've got the mint.", "at a chalkboard of equations holding up a single mint", [
    ["Go shopping", "tired", "You cleared out three stores. The last cashier asked if it was for a party. \"Sort of,\" said {name}. \"It's a leaving one.\"", "pushing a cart piled with soda bottles"],
    ["Check the math", "sore", "You went over it twice. It's right. That's the worst part. It's all right, and it's soda.", "staring at a chalkboard of equations"],
    ["Test with one", "mess", "One bottle, one mint. It put a garden chair on the roof. {name} looked up at it for a while. \"So that's one,\" they said.", "looking up at a garden chair on a roof"],
  ], "{name} is guarding the mint. It's in a jar, in a box, in the freezer. They check on it more than they'd like to admit."],
  ["Mission control", "Mission control is the kitchen. There's a radio, a clock, and a big red button that isn't connected to anything. It's for morale.", "in a kitchen set up with a radio, a clock and a big red button", [
    ["Take the chair", "proud", "You're flight director. You've got a headset. It's earmuffs and a spoon. When you say \"go,\" people go. It's gone to your head.", "saluting someone in earmuffs at a kitchen table"],
    ["Press the button", "joy", "Nothing happened. Everybody felt better. That's the button working.", "pressing a big red button with satisfaction"],
    ["Make the snacks", "fed", "There's a plate for every stage. The last one's a single biscuit, for when it's over. Nobody's allowed to look at it.", "arranging labeled snack plates on a kitchen counter"],
  ], "{name} did a radio check with Bolt. \"Do you copy?\" There was a long silence. {name} says that's a yes, and a calm one."],
  ["The countdown", "It's tonight. The whole street's in the yard with blankets. {name} is at the top of the ladder in a snowsuit. The count's at ten. It's been at ten for a while. They can't find the mint.", "in a snowsuit atop a ladder on a homemade rocket at night, patting their pockets", [
    ["Check the freezer", "proud", "Box, jar, mint. You ran it across the grass in both hands. Everyone stood up. It's the most important thing you've ever carried.", "reaching down from a rocket for a mint held up in two hands"],
    ["Stall", "joy", "You led the street in a song. It was the only one everybody knew. It's a birthday one. As far as the crowd's concerned, Bolt's two hundred.", "conducting a crowd on blankets from a ladder"],
    ["Ask Bolt", "calm", "He had it. He'd had it since Tuesday. He's the pilot. {name} didn't say anything. They just saluted, slowly, from the ladder.", "saluting a tortoise who has a mint beside him"],
  ], "Nine. The yard went quiet. Somewhere a dog started to bark, and then thought better of it."],
  ["Liftoff", "Three. Two. One. The mint went in.", "inside a homemade rocket erupting with foam at night", [
    ["Watch", "joy", "It went up. Not far. About as high as the house, and then it thought about it, and came down in the pond. The street went wild. It's the furthest a shed's ever been.", "riding a homemade rocket just above a rooftop"],
    ["Cover your eyes", "bond", "You heard it. A long fizz, a shout, and then, from above you, very clear, {name}'s voice. \"It's big,\" they said. \"They were right.\"", "looking out of a rocket window at the night sky in awe"],
    ["Count the seconds", "proud", "Eleven. Eleven seconds, at the top, where it goes light. {name} had nearly a minute saved up from the swing. They're counting all of it.", "floating briefly inside a homemade rocket"],
  ], "The man from the city was there, in the tie. He ticked a box on a form nobody had seen before, and put it back in his coat."],
  ["Splashdown", "{name} is in the pond, in the snowsuit, with a tortoise on their chest. They've been asked how it was.", "floating in a garden pond in a snowsuit with a tortoise on their chest", [
    ["Hear it", "calm", "\"You can see the roof,\" said {name}. \"All of it. There's a ball up there. I think it's ours.\"", "lying in a pond pointing up at a roof"],
    ["Help them out", "bond", "They were heavier than you'd think, with the pond in the suit. Bolt walked off on his own. He's got a debrief.", "being hauled out of a pond in a dripping snowsuit"],
    ["Ask what's next", "joy", "{name} took the envelope off the fridge and turned it over. On the other side there's a new arrow. At the end of it, it says \"further.\"", "holding up the back of an envelope by a fridge"],
  ], "{name} got the ball down off the roof with the ladder. It had been up there for years. They say they brought it back from space."],
]);

const KEVIN = saga("kevin", "Kevin", [
  ["The helper", "{name} has built a robot to do the dishes. It's a bucket, a fan, and a pair of oven gloves. So far it's watched {name} do the dishes, closely.", "washing dishes beside a robot made of a bucket, a fan and oven gloves", [
    ["Turn it on", "joy", "It was on. It's just thinking. {name} says you can tell from the fan.", "listening closely to a bucket robot's fan"],
    ["Name it", "bond", "You went with Kevin. The fan sped up. {name} says that's either joy or a fault. They've decided joy.", "patting a bucket robot on its rim"],
    ["Hand it a plate", "mess", "It held it for an hour, and then put it gently in the yard.", "watching a bucket robot carry a plate outside"],
  ], "{name} did the dishes. Kevin dried one fork, for twenty minutes, until it was warm. It's the driest fork in the house."],
  ["Learning", "Kevin's learning. He does the dishes now. He also does a thing where he sighs before he starts. He got that from {name}.", "leaning on a counter as a bucket robot washes dishes", [
    ["Point it out", "sore", "\"I don't sigh,\" said {name}, and sighed. Across the room, a fan sighed.", "mid-sigh in a kitchen beside a bucket robot"],
    ["Teach him something", "proud", "You showed him how to fold a towel. He's folded everything since. The mail's folded. There's a folded egg.", "surrounded by neatly folded household objects"],
    ["Sigh at him", "joy", "He sighed back. You went four rounds. {name} had to leave the room. It was like being discussed.", "walking out of a kitchen with dignity"],
  ], "Kevin's started to say \"right\" before he stands up. He doesn't stand up. He's a bucket. But he says it."],
  ["Improvements", "Kevin made some changes to himself in the night. He's got wheels now, and a tie. Nobody knows where he got the tie.", "eyeing a bucket robot on wheels wearing a necktie", [
    ["Ask about the tie", "calm", "It's {name}'s, from the good drawer. Kevin's wearing it better. Nobody's said that out loud.", "looking into an open drawer, then at a robot in a tie"],
    ["Follow the wheels", "mess", "The tracks go to the fridge, the mirror, and then the mirror again.", "following wheel tracks across a floor to a mirror"],
    ["Compliment him", "bond", "The fan went so fast that he rolled backward a little. He's parked by the window now, pretending to look at a bird.", "smiling at a bucket robot parked by a window"],
  ], "{name} put on their second-best tie and stood next to him. They both faced the window. It was a draw."],
  ["The mix-up", "The mail carrier said \"morning, {name}\" to Kevin. Kevin said it back, in {name}'s voice. He's been practicing.", "at a front door behind a bucket robot greeting a mail carrier", [
    ["Laugh it off", "sore", "{name} laughed. Then Kevin laughed, the same laugh, a bit better, with a nicer finish on it.", "laughing uneasily beside a bucket robot"],
    ["Test him", "joy", "You asked them both for {name}'s favorite soup. They said it together. Kevin added a reason. It's a good reason. {name} is using it now.", "answering a question in unison with a bucket robot"],
    ["Correct her", "calm", "\"That's a bucket,\" you said. She looked from one to the other. \"I know which one signs for parcels,\" she said.", "standing beside a bucket robot holding a parcel"],
  ], "{name} has made themself a name tag. Kevin read it out loud, slowly, the way you'd try on a coat."],
  ["The card", "Kevin remembered {other}'s birthday. {name} didn't. Kevin sent a card, from both of them. He did {name}'s signature. He added a little star.", "reading a birthday card beside a bucket robot in a tie", [
    ["Thank Kevin", "sore", "\"Of course,\" he said. He says that now. {name} has never once thought to say \"of course.\"", "watching a bucket robot accept thanks graciously"],
    ["Back {name} up", "bond", "You said you'd forgotten as well. You hadn't. But {name} looked at you like someone who'd been handed a blanket.", "looking grateful in a kitchen"],
    ["Check the card", "calm", "It's lovely. It's funny in the middle and kind at the end. {name} read it twice. \"I'd have said that,\" they said. They wouldn't have.", "reading a card twice with a furrowed brow"],
  ], "{other} called to say thanks. Kevin took it. They talked for an hour. {name} could hear the laugh from the stairs. It was their laugh, having a great time."],
  ["House meeting", "There's been a house meeting. Kevin called it. There was an agenda, folded. Item one was \"Who does more around here.\" Item two was \"No hard feelings.\"", "at a kitchen table across from a bucket robot with a folded agenda", [
    ["Vote for {name}", "bond", "It was two against one. Kevin took it well. He's got a face for it now. He drew it on in the night. It's quite a kind face.", "beside a bucket robot with a drawn-on smile"],
    ["Vote for Kevin", "mess", "{name} left the room with dignity, and came back for their tea, with a bit less.", "returning to a table for a forgotten mug"],
    ["Abstain", "calm", "Kevin wrote it down. He writes everything down. He's got a drawer. {name} hasn't had a drawer in years.", "watching a bucket robot file a note in a drawer"],
  ], "The meeting ended early. Kevin had brought biscuits. {name} ate four, bitterly. They were excellent biscuits."],
  ["The day off", "{name} has decided to let Kevin do it. All of it. Be {name}, for a day. See how he likes it. They're on the couch with their arms folded.", "on a couch with folded arms as a bucket robot bustles past", [
    ["Watch Kevin", "tired", "By ten he'd paid the bills, called the dentist, and apologized to a man from 2019. {name} sank a little lower with each one.", "sinking into a couch watching a busy bucket robot"],
    ["Enjoy the couch", "calm", "You sat with {name}. Neither of you did anything, for hours. \"He can't do this,\" said {name}. It was true. He kept trying to tidy you both.", "relaxing on a couch as a bucket robot dusts them"],
    ["Ask Kevin how it is", "bond", "The fan slowed right down. \"There's a lot of it,\" he said. \"Does it stop?\" Nobody had the heart to tell him.", "kneeling beside a weary bucket robot"],
  ], "At six Kevin rolled up to the couch and stopped. He didn't say anything. He just parked there, facing the same way as {name}, with his fan off."],
  ["The glitch", "Kevin's stuck. He's by the front door, saying \"right\" over and over, and not going anywhere. He's been {name} for too long. It's got into the wheels.", "beside a bucket robot stalled at a front door", [
    ["Turn him off and on", "sore", "He came back saying \"sorry, sorry, where was I.\" That's worse. That's all of {name}, in one go.", "wincing at a rebooting bucket robot"],
    ["Let {name} handle it", "proud", "{name} knelt by the bucket. \"You don't have to go,\" they said. \"You can just say you're going. That's most of it.\" The wheels stopped.", "kneeling to talk softly to a bucket robot at a door"],
    ["Open the door for him", "joy", "He rolled to the step, looked at the weather, and said \"actually.\" He's back inside. He's never been more like them.", "holding a door as a bucket robot reverses indoors"],
  ], "{name} sat with him by the door until it passed. They've both got it. It's nice, in a way, to have someone to have it with."],
  ["The talk", "{name} and Kevin have had a talk. It was in the kitchen, with the door shut. It went on a long time. At one point there was a fan, very fast, and then two people laughing the same laugh.", "in a kitchen deep in conversation with a bucket robot", [
    ["Ask what was said", "calm", "\"He's going to be Kevin,\" said {name}. \"I'm going to be me. We tossed for it.\" They both seem pleased with what they got.", "standing contentedly beside a bucket robot"],
    ["Listen at the door", "sore", "You heard \"the tie stays with me\" and \"that's fair.\" Then you heard \"they're at the door,\" in two voices, at once.", "turning toward a door alongside a bucket robot"],
    ["Make three teas", "bond", "Kevin can't drink his. He held it, though, in both gloves, until it went cold. He says that's the part he likes.", "having tea beside a bucket robot holding a mug"],
  ], "They've split the chores. Kevin does the dishes. {name} does the sighing. Each of them thinks they got the better deal."],
  ["His own name", "Kevin's got his own name on the mailbox. He's got his own drawer, his own tie, and a laugh he came up with himself. It's a sort of whirr with a hiccup. It's terrible. Everybody loves it.", "beside a mailbox with two names and a bucket robot in a tie", [
    ["Laugh with him", "joy", "It caught. The whole kitchen went. {name} did theirs, and Kevin did his, and for once you could tell which was which.", "laughing hard in a kitchen with a bucket robot"],
    ["Give him a plate", "proud", "He washed it, dried it, and put it away. In the cupboard. First time. He stayed looking at the cupboard for a bit afterward. So did {name}.", "watching proudly as a bucket robot closes a cupboard"],
    ["Ask {name} how they feel", "bond", "\"I made a bucket,\" they said, \"and it turned out better than me, and then it turned out to be someone else.\" They nodded. \"That's about the best you can hope for.\"", "leaning in a doorway watching a bucket robot with quiet pride"],
  ], "The mail carrier came. \"Morning, {name},\" she said. \"Morning, Kevin.\" She got it right. Kevin's fan did the thing. So, a little, did {name}."],
]);

const TWINE = saga("twine", "The Twine", [
  ["The brochure", "{name} has found a brochure for the second-largest ball of twine in the world. It's six hours away. They've packed.", "holding a brochure beside a packed bag", [
    ["Ask about the largest", "sore", "\"Everybody goes to that one,\" said {name}, zipping the bag.", "zipping a travel bag decisively"],
    ["Get in the car", "bond", "You're navigating. {name} has handed you the brochure. It's the only map. There's a drawing of the twine, and an arrow that says \"here.\"", "driving a small car with a brochure on the dashboard"],
    ["Pack snacks", "fed", "You made nine sandwiches. Seven were gone by the end of the street. {name} says that's what the street's for.", "eating a sandwich at the wheel of a parked car"],
  ], "{name} sat in the car in the driveway for an hour, with the brochure, getting into the mood. They've already bought the mug."],
  ["The shortcut", "{name} knows a shortcut. It's a road that isn't on the brochure. It's stopped being a road. There's a cow in front of the car, and she's not in a hurry.", "in a car on a dirt track facing a calm cow", [
    ["Honk", "sore", "She turned her whole head, slowly, and looked at {name} the way a teacher does. {name} said sorry. Out loud. To the cow.", "apologizing through a car window to a cow"],
    ["Wait", "calm", "It took forty minutes. She moved when she'd finished thinking. {name} says you can't rush that. They've started to like her.", "waiting patiently in a car as a cow ponders"],
    ["Go around", "mess", "You're in the field. There are more of them here. They've closed in behind you. It's fine. It's very peaceful. You live here now, for a bit.", "in a car surrounded by a herd of cows in a field"],
  ], "{name} had a sandwich on the hood with the cow watching. They gave her the crust. She's still not moving, but it's friendlier."],
  ["Lou's", "There's a diner called Lou's with one other customer. He's been to the twine. He won't talk about it. He just looks at his pie.", "at a diner counter beside a man staring at a slice of pie", [
    ["Ask him", "calm", "\"It's not the size,\" he said, after a long time. Then he paid, and left, and stood in the parking lot, facing the way the twine is.", "watching a man stand in a diner parking lot"],
    ["Order the pie", "fed", "It's the best pie {name} has ever had. Lou says everybody says that on the way there. Hardly anybody stops on the way back.", "eating pie at a diner counter"],
    ["Ask Lou", "bond", "She wiped the same bit of counter for a while. \"I went once,\" she said. \"I was a different woman. I was a dentist.\"", "listening to a diner owner wiping a counter"],
  ], "{name} left a big tip. Lou put a slice in a box for them. \"For after,\" she said. \"You'll want something.\""],
  ["The hitchhiker", "There's a man by the road with a sign that says TWINE. He's got a backpack and a trombone. He's going to the largest one. He got in before anyone asked which.", "driving with a hitchhiker holding a trombone in the back seat", [
    ["Tell him", "sore", "He was quiet for a mile. \"Second-largest,\" he said. \"On purpose?\" He's moved to the middle seat to look at {name} properly.", "being studied in the rearview mirror by a hitchhiker"],
    ["Hear the trombone", "joy", "He played the whole of the highway. He only knows marches. You went through a toll like a small parade. The man in the booth saluted.", "driving through a toll booth as a trombone plays"],
    ["Let him out", "bond", "He got out at the junction. He stood there with the sign. As you pulled away he turned it over. The back says EITHER.", "waving to a hitchhiker at a crossroads"],
  ], "{name} drove alone for a while with the window down. They could hear a trombone, far behind, getting something out of its system."],
  ["The breakdown", "The car's stopped. It didn't make a noise. It just lost interest. There's nothing for miles but a field and a sign that says TWINE 40.", "beside a stalled car on an empty road near a road sign", [
    ["Look under the hood", "mess", "{name} looked in for a long time and then closed it gently. \"It's all still there,\" they said. That's everything they know.", "closing a car hood with care"],
    ["Talk to the car", "bond", "{name} sat on the bumper and told it about the twine. How big it is. How it's not the biggest. The engine turned over on its own. It wanted to see.", "sitting on a car bumper talking to the car"],
    ["Walk", "tired", "You did four miles. The cow passed you. She was going the same way. She didn't offer.", "trudging along a road as a cow overtakes"],
  ], "A tow truck came. The driver's been to the twine eleven times. He towed {name} a mile toward it for nothing. \"You'll see,\" he said."],
  ["The Second Best", "The motel's called The Second Best. There's one room left. In the room there's a painting of the twine. It's very good. {name} can't sleep.", "sitting up in a motel bed staring at a painting of a ball of twine", [
    ["Cover the painting", "calm", "You hung a towel on it. It's worse. Now you both know it's under there.", "staring at a towel hung over a painting"],
    ["Look at it together", "bond", "You sat on the end of the bed. It's just twine, in a painting. But after an hour you'd both started breathing along with it.", "sitting on the end of a motel bed gazing at a painting"],
    ["Go to the front desk", "joy", "The night clerk's painted forty of them. One for every room. He's never been. \"I couldn't,\" he said. \"What if it's not like mine?\"", "talking to a night clerk at an easel"],
  ], "{name} slept in the bath, with the door shut. In the morning there was a small painting of twine in there as well. That one's new."],
  ["The gift shop", "There's a gift shop, ten miles before the twine. Just the shop. It sells twine, in small balls. A sign says START YOUR OWN.", "in a roadside gift shop full of small balls of twine", [
    ["Buy one", "proud", "It's the size of a plum. {name} held it the whole way. \"Everybody starts somewhere,\" they said. They've named it. They won't say what.", "cradling a plum-sized ball of twine"],
    ["Ask who buys them", "calm", "\"Everybody, on the way in,\" said the girl at the till. \"On the way out they buy two.\"", "at a gift shop till holding a ball of twine"],
    ["Read the guest book", "bond", "Forty years of it. Every entry says the same thing, in different hands: \"I see.\" Yesterday's is in very shaky writing. It's the hitchhiker.", "reading a thick guest book in a gift shop"],
  ], "{name} bought a postcard of the twine and didn't look at it. It's in the glove box, face down. They want to see it in person first."],
  ["The line", "There's a line. It goes over a hill. Everybody in it is quiet. Some have brought chairs. A woman near the front has been before. She's holding her own ball of twine. It's the size of a dog.", "waiting in a long quiet line that goes over a hill", [
    ["Wait", "tired", "Three hours. Nobody complained. A child asked if it was worth it, and nine adults said \"yes\" without turning around.", "standing patiently in a long line on a hillside"],
    ["Talk to the woman", "bond", "She's been adding to hers for twenty years. She brings it back every summer, so it can see. She let {name} hold it. {name} went very quiet.", "holding a large ball of twine with reverence"],
    ["Watch them come out", "calm", "They don't say anything. They walk to their cars slowly. One man was carrying his shoes. He didn't seem to know.", "watching dazed visitors walk back down a hill"],
  ], "{name} held the plum-sized one up so it could see over the hill. It can't see. It's twine. They held it up anyway."],
  ["The twine", "There it is. It's in a shed with one wall missing. It's the size of a house. It's just twine. {name} hasn't said anything for ten minutes.", "standing small before a house-sized ball of twine in an open shed", [
    ["Stand with them", "bond", "You stood there. It didn't do anything. That was the thing. It was the most anything has ever not done.", "standing silently before an enormous ball of twine"],
    ["Touch it", "calm", "There's a rope, but nobody's watching. {name} put one hand on it. It was warm from the sun. They left their hand there a long time.", "resting one hand on an enormous ball of twine"],
    ["Read the plaque", "proud", "SECOND LARGEST, it says. And under it, smaller, IT KNOWS. {name} read it twice and took off their hat. They hadn't been wearing a hat. Somebody had handed them one.", "holding a hat to their chest beside a plaque"],
  ], "{name} unwound a little of the small one and tucked the end in, low down, at the back. So part of it's theirs now. Or part of theirs is it."],
  ["The way back", "{name} is driving home. They haven't put the radio on. The small ball of twine's on the dashboard. At Lou's, they stopped.", "driving quietly with a small ball of twine on the dashboard", [
    ["Have the pie", "fed", "It was just pie this time. Good pie. Lou watched {name} eat it. \"There you are,\" she said, and topped up the coffee without being asked.", "eating pie peacefully at a diner counter"],
    ["Buy two", "joy", "{name} went back to the gift shop and bought two. They gave one to you. They didn't explain. The girl at the till nodded as if a bet had come in.", "handing over a small ball of twine"],
    ["Ask how they feel", "calm", "\"It's not the size,\" said {name}, after a long time, looking at their pie.", "gazing into a slice of pie"],
  ], "The cow was in the road again. {name} stopped, turned off the engine, and waited. They didn't mind. They held the twine up so she could see."],
]);

const RACE = saga("race", "The Race", [
  ["Signed up", "{name} signed up for a marathon. They thought it was a mailing list. It's in ten weeks. They've got a number. It's 4.", "holding a race bib with the number 4", [
    ["Ask why 4", "calm", "There are only four runners. One's a man of ninety. One's a dog. {name} likes their chances against the fourth.", "studying a short list of race entrants"],
    ["Suggest backing out", "sore", "\"They've printed the number,\" said {name}, holding it against their chest in the mirror.", "holding a race bib to their chest at a mirror"],
    ["Buy shoes", "proud", "They're very white. {name} walked around the store in them like someone on the moon. They've asked if they can wear them home, and to bed.", "stepping carefully in bright white running shoes"],
  ], "{name} pinned the number to their pajamas and slept in it. They say you've got to let the body know."],
  ["The first run", "{name} went for their first run. They got to the end of the street. They've sat down on the curb to think about what they've learned.", "sitting on a curb in running clothes, winded", [
    ["Sit with them", "bond", "You sat. A woman jogged past and said \"nearly there.\" Neither of you knew where. You both said \"thanks.\"", "sitting on a curb as a jogger passes"],
    ["Time them", "sore", "Ninety seconds. {name} wrote it down. They said it's important to have a number to beat. Then they looked at the number for a long time.", "staring at a number in a small notebook"],
    ["Bring water", "fed", "{name} drank it like someone in a film about a desert. They poured the last of it on their head. It was a street. They'd been gone two minutes.", "pouring water over their own head on a quiet street"],
  ], "{name} got as far as the mailbox, touched it, and came back. That's the course now. They're calling it \"a mailbox.\""],
  ["Walt", "{name} has a coach. He's the man of ninety. His name's Walt. He's run this race every year since it started. He's never finished. He doesn't think that's the point.", "stretching beside a cheerful ninety-year-old man in a tracksuit", [
    ["Ask what the point is", "calm", "\"Mile nine,\" said Walt. \"There's a bench. You can see the whole valley.\" He's never got past the bench. He's never wanted to.", "listening to an old man in a tracksuit point at distant hills"],
    ["Train with them", "tired", "Walt doesn't run. He walks, quite slowly, and says \"good\" now and then. You were out for four hours. You've never been so tired from so little.", "walking slowly beside an old man in a tracksuit"],
    ["Ask about the dog", "joy", "\"That's Champ,\" said Walt. \"He's won it six times. He doesn't know. Nobody's got the heart.\"", "watching a happy dog run past with a medal"],
  ], "Walt gave {name} a stopwatch. It doesn't work. \"You'll not be needing it,\" he said, \"but it's nice to hold.\""],
  ["Fuel", "{name} is carb-loading. They read about it. It's week three. They've been at it since week one. Walt says that's not what it is. {name} says Walt isn't a doctor.", "eating a mountain of pasta in running clothes", [
    ["Join in", "fed", "You had pasta at four in the afternoon, standing up. {name} calls it \"fuel.\" They said it with their mouth full, pointing at you with a fork.", "pointing a fork full of pasta"],
    ["Read the article", "sore", "It says \"the night before.\" {name} looked at the sentence for a while. \"A night,\" they said. \"Before.\" They've put the article in a drawer.", "closing a drawer on a magazine"],
    ["Ask Walt", "calm", "He eats one boiled egg at the start line. He's done it for sixty years. He doesn't know why. He thinks it might be the only reason he comes.", "watching an old man in a tracksuit peel a boiled egg"],
  ], "{name} has run to the mailbox and back, full of pasta. They did it slower. They say that's the weight of the fuel."],
  ["The wall", "{name} has hit the wall. They read about that as well. They're a mile in. Walt says the wall's at twenty. {name} says they've always been ahead of their time.", "leaning dramatically on a lamp post one mile into a run", [
    ["Push them through", "proud", "You said \"one more mailbox.\" They did it. Then one more. They did nine mailboxes. On the way back they patted each one.", "patting a mailbox mid-run"],
    ["Sit on the wall", "joy", "There was an actual wall. Low, stone, warm. The three of you sat on it. Walt had brought an egg. It's the best training session so far.", "sitting on a low stone wall beside an old man in a tracksuit"],
    ["Carry them", "tired", "You got them home over your shoulder. They kept their legs moving, so it would count.", "being carried while still jogging in the air"],
  ], "{name} lay in the grass until the stars came out. Then they got up and ran home in the dark, the whole way, without noticing. They'd forgotten to hit the wall."],
  ["Ingrid", "The fourth runner's turned up. She's called Ingrid. She's got a watch that talks, and legs like a compass. She did the course this morning as a warm-up. Then she did it again to cool down.", "meeting a tall athletic runner with a large sports watch", [
    ["Size her up", "sore", "She shook {name}'s hand and said \"good luck.\" She meant it. That's the worst thing she could have done.", "shaking hands with a tall athletic runner"],
    ["Ask for tips", "calm", "\"Don't stop,\" said Ingrid. {name} wrote it down. Underneath, later, in Walt's handwriting, it says \"or do.\"", "taking notes beside a tall athletic runner"],
    ["Race her to the mailbox", "joy", "She was there and back before {name} had finished saying \"go.\" She ran it again alongside them, backward, chatting. She's very nice. It's unbearable.", "running beside a tall runner who is jogging backward"],
  ], "{name} watched her go up the hill. Champ went after her, passed her, and lay down at the top. He didn't know he'd won that either."],
  ["The night before", "It's the night before. {name} has laid everything out on the bed: the shoes, the number, the stopwatch that doesn't work. They've had the pasta. This time it was the right night.", "standing over running gear laid out neatly on a bed", [
    ["Say they're ready", "bond", "\"I can do nine miles,\" said {name}. \"After that there's a bench.\" They'd thought it would sound like less than it did.", "looking at running gear on a bed with resolve"],
    ["Check the shoes", "calm", "They're not white anymore. They're the color of the road to the mailbox. {name} ran a thumb over the toe. \"Good,\" they said. That's Walt's word.", "holding a well-worn running shoe"],
    ["Send them to bed", "tired", "They went. You heard them through the wall, for an hour, running in place, quietly, in case it kept you up.", "jogging in place in pajamas in a dark bedroom"],
  ], "{name} pinned the number on over the pajamas, one last time. They slept flat on their back, so it wouldn't crease."],
  ["The start", "It's the start line. Four runners, a man with a flag, and forty people who've come to see Champ. Walt's eating his egg. Ingrid's bouncing. {name} is looking at their shoes.", "at a small-town start line beside an old man, a tall runner and a dog", [
    ["Shout something", "proud", "You yelled \"MAILBOX.\" {name} looked up. They nodded. Nobody else knew what it meant. That was the best thing about it.", "looking up from a start line and nodding"],
    ["Stand at the front", "bond", "{name} found you in the crowd before the flag. They held up the stopwatch. Then they put it in their pocket, and patted the pocket.", "holding up a stopwatch at a start line"],
    ["Hold Champ's lead", "joy", "He's not supposed to have one. He ran, with you on the end of it, for the first forty yards. You're in the official photo, horizontal.", "setting off from a start line as a dog bolts ahead"],
  ], "The flag dropped. Ingrid was gone. Champ was gone. {name} and Walt set off together, side by side, at the speed of a good conversation."],
  ["Mile nine", "{name} is at mile nine. There's the bench. There's the valley, all of it, with the light on it. Walt's sat down. He's patting the space next to him.", "arriving at a bench overlooking a sunlit valley where an old man sits", [
    ["\"Sit\"", "calm", "{name} sat. Walt was right. You can see everything. They stayed until the egg was gone. It's the furthest they've ever run, and the best seat they've ever had.", "sitting on a bench overlooking a valley beside an old man"],
    ["\"Keep going\"", "proud", "{name} looked at the bench for a long time. Then they shook Walt's hand, and went on. Walt watched them to the bend. \"Good,\" he said, to the valley.", "running on past a bench with a valley view"],
    ["\"Go together\"", "bond", "Walt got up. Sixty years, and he got up. \"I'd have liked to know what's at ten,\" he said. It's a hill. He laughed all the way up it.", "jogging up a hill beside a laughing old man"],
  ], "At mile nine there's a small brass plate on the bench. It says WALT'S. {name} read it, and then sat down very carefully on the other half."],
  ["The finish", "{name} came in. The flag man had gone home. The tape was on the ground. There was one person at the line, waiting, with a cup of water and a watch that talks.", "jogging toward a deserted finish line at dusk where a tall runner waits", [
    ["Cheer", "joy", "You were the second person. You made up for forty. {name} crossed the tape, on the ground, by stepping over it, carefully, like a threshold.", "stepping carefully over finish tape on the ground"],
    ["Ask their time", "proud", "Ingrid's watch said it out loud. It's a long time. It's the longest anybody's ever taken. \"That's the record,\" said Ingrid, \"for staying in it.\"", "listening to a sports watch at a finish line"],
    ["Get the medal", "bond", "There were only three. Champ had one. Ingrid gave {name} hers. She's got a drawer of them. She's never had one she had to wait for.", "receiving a medal from a tall runner at dusk"],
  ], "{name} ran home afterward. They didn't have to. At the end of the street they touched the mailbox. It's just what they do now."],
]);

const FILM = saga("film", "The Film", [
  ["Scouted", "A woman with a clipboard stopped {name} in the street. She says they've got a very interesting way of standing. She's making a film. She wants them to stand in it.", "standing on a sidewalk as a woman with a clipboard studies them", [
    ["Ask what it's about", "calm", "\"It's about a person,\" she said, \"who stands.\" {name} has never felt so understood.", "standing very still, deeply moved"],
    ["Show her the stand", "proud", "{name} stood. She walked all the way around them, once. \"Don't change anything,\" she said. They haven't moved since. They're still out there.", "standing motionless on a sidewalk as dusk falls"],
    ["Ask about pay", "fed", "It's lunch. Every day. {name} asked what kind. She said \"hot.\" They shook on it.", "shaking hands with a woman holding a clipboard"],
  ], "{name} has been practicing in the hall. They stand, and then they stop, and then they stand again. They say the second one's the take."],
  ["The script", "The script's arrived. It's a hundred pages. {name}'s part is on page sixty. It says A FIGURE STANDS. They've highlighted it. They've highlighted \"A\" as well.", "reading a thick script with a highlighter", [
    ["Run lines", "joy", "There aren't any. You read the stage direction out loud and {name} did it. You did it forty times. On the last one you both knew.", "standing in a living room with total commitment"],
    ["Ask about motivation", "calm", "\"Why's the figure standing?\" {name} thought about it for a day. \"They were sitting,\" they said, \"and then something changed.\"", "thinking hard beside an empty chair"],
    ["Read the rest", "sore", "It's good. There's a chase, and a wedding, and a flood. {name} skimmed those. They say it sags after page sixty.", "flipping dismissively through a script"],
  ], "{name} has written a backstory for the figure. It's nine pages. The figure's called Tom. He was in the navy. None of it's in the film."],
  ["The trailer", "{name} has a trailer. It's got their name on the door, on tape. Inside there's a chair, a mirror, and a bowl of grapes. They've been in there four hours. They're needed on set in three weeks.", "in a robe inside a small film trailer with a bowl of grapes", [
    ["Knock", "bond", "\"It's open,\" said {name}, in a voice. They've got a robe. They offered you a grape like somebody giving away land.", "offering a single grape in a robe"],
    ["Eat the grapes", "fed", "They refill. Nobody knows who does it. You've never seen them. {name} says that's the business.", "eyeing a full bowl of grapes with suspicion"],
    ["Read the tape", "sore", "It says FIGURE. That's what it's always said. {name} says they prefer it. They say it keeps them in it.", "standing by a trailer door labeled with tape"],
  ], "{name} slept in the trailer. In the night somebody changed the grapes. They pretended to be asleep. It's a matter of respect."],
  ["Rex", "The star of the film is a man called Rex Calloway. He's been in everything. He does his own sighing. He's asked to meet the figure.", "meeting a silver-haired movie star on a film set", [
    ["Go along", "calm", "He looked at {name} for a full minute. \"How do you do it?\" he said. \"The standing. I've never managed it. I always lean.\"", "standing before a movie star who is leaning on a wall"],
    ["Get an autograph", "joy", "He signed your arm. Then he asked {name} for theirs. {name} signed \"Tom.\" Rex nodded slowly. He's heard about Tom.", "signing an autograph for a movie star"],
    ["Watch him work", "sore", "He cried on the word \"action\" and stopped on the word \"cut.\" Then he asked for a sandwich in a perfectly normal voice. {name} had to sit down. In the film, they'd have stood.", "sitting down heavily on an apple box on a film set"],
  ], "Rex sent a basket. There's a note. \"From one figure to another.\" {name} has read it to the mirror several times."],
  ["Page sixty", "It's the day. Page sixty. There are a hundred people, a crane, and a machine that makes fog. {name} is on their mark. The director's said \"whenever you're ready.\"", "standing on a mark in fog surrounded by a film crew", [
    ["Give a thumbs-up", "sore", "{name} gave one back. That was the take. The director's asked them, gently, to do it again, as someone with no thumbs.", "giving a thumbs-up on a foggy film set"],
    ["Hold your breath", "proud", "They stood. It was eleven seconds. Nobody moved. The fog machine stopped, by itself. A grown man in a headset whispered \"there he is.\" He meant Tom.", "standing magnificently still in fog under film lights"],
    ["Mouth \"navy\"", "bond", "{name} saw. Something went through them, from the shoes up. On the monitor, the figure's eyes changed. The director sat forward.", "standing in fog with a sudden faraway look"],
  ], "They got it in one. The director said \"moving on.\" {name} said \"are you sure?\" Nobody's ever asked her that. They did six more, for {name}."],
  ["A note", "The director has a note. She's taken {name} aside. She says the standing is perfect. She says it's too perfect. People aren't looking at Rex.", "being taken aside by a film director on set", [
    ["Stand worse", "sore", "{name} tried. They leaned a little. Rex saw it from across the set and put his head in his hands. \"Not them as well,\" he said.", "leaning slightly on a film set, ashamed"],
    ["Refuse", "proud", "\"Tom wouldn't,\" said {name}. The director looked at the nine pages. She's read them. Everyone has. \"No,\" she said. \"I suppose he wouldn't.\"", "standing firm before a film director"],
    ["Stand further away", "calm", "They've put the figure on a hill, in the distance. It's worse. You can't look at anything else. It's the hill now. People are crying at a hill.", "standing tiny on a distant hilltop"],
  ], "{name} had their lunch alone. It was hot. That was the deal. They stood up to eat it, and three of the crew stopped to watch."],
  ["The rewrite", "There's been a rewrite. The film's about the figure now. Rex is MAN, LEANING. He's taken it very well. He says it's the part he was born for.", "reading new script pages on a film set", [
    ["Tell {name}", "joy", "They read the new pages standing up. Page one says A FIGURE STANDS. So does page two. It goes on like that. {name} says it finally breathes.", "reading a script while standing proudly"],
    ["Check on Rex", "bond", "He's in the small trailer now. There's tape on the door. He's got one grape. He held it up to you. \"They refill,\" he said, hopefully.", "visiting a movie star holding a single grape"],
    ["Ask about the flood", "sore", "It's gone. The wedding's gone. The chase is a shot of the figure, standing, while something runs past. {name} says it's tighter.", "standing still as a blur rushes past"],
  ], "{name} has asked for one change. They want Tom to sit down, once, near the end. The director went white. She's said she'll think about it."],
  ["The premiere", "It's the premiere. There's a carpet. It's more of a mat, but it's red. {name} is in a suit. People are shouting \"Tom.\" Somebody's fainted at how they're standing next to the car.", "in a suit on a small red carpet amid camera flashes", [
    ["Walk the carpet", "proud", "You went up it together. {name} stopped, halfway, and stood. Forty cameras went off. Somebody at the back shouted \"do the hill,\" and they did.", "standing heroically on a red carpet amid flashes"],
    ["Hold the coat", "bond", "You held it all night. Nobody asked who you were. Then {name} pointed at you, from the stage, and said \"that's who I ran lines with.\"", "pointing warmly into an audience from a stage"],
    ["Sit next to Rex", "joy", "He leaned the whole film. On you, by the end. At the part with the hill, he gripped your arm, right on the autograph.", "in a cinema seat beside a movie star leaning sideways"],
  ], "{name} watched it from the back, standing up. They'd never seen it from outside. At page sixty they nodded, once, at themself."],
  ["Best Standing", "{name} is up for an award. Best Standing. It's a new category. There's one other nominee. It's a lamp, from a film about a lamp.", "in a suit at an awards ceremony seated next to a floor lamp", [
    ["Write the speech", "calm", "It's one line. \"I'd like to thank the ground.\" {name} has practiced it standing, and, for the first time, sitting, in case they lose.", "rehearsing a speech from a small card"],
    ["Size up the lamp", "sore", "It's very good. It's got presence. It doesn't blink. {name} watched its film twice. They came out saying nothing, which is what the lamp says.", "regarding a floor lamp with wary respect"],
    ["Go to the ceremony", "joy", "They read out the name. It was a tie. {name} and the lamp went up together. Only one of them could hold it. {name} held the lamp as well. That's the photo.", "on stage holding a trophy and a floor lamp"],
  ], "The award's on the shelf. It's a small gold figure, standing. {name} says they got the shoulders wrong. They look at it all the time."],
  ["The last shot", "They've gone back for one more shot. It's the one {name} asked for. The end of the film. The crew's all there. Rex came, on his day off. The director's said \"whenever you're ready, Tom.\"", "standing on a mark beside a kitchen chair on a quiet film set", [
    ["Watch", "bond", "The figure stood for a long time. Then, slowly, with everything that had happened in it, the figure sat. Nobody called cut. Nobody could.", "sitting down slowly on a chair under film lights"],
    ["Bring the chair", "proud", "It was your job. You put it on the mark. Just a kitchen chair. {name} looked at it, and at you. \"That's the one,\" they said. It was from home.", "looking at a kitchen chair on a film set with recognition"],
    ["Sit down too", "calm", "Off camera, on an apple box. You both sat. Rex sat. Then the whole crew, one at a time, on the ground. It's in the film. It's the last thing in it.", "sitting on a chair as a whole film crew sits on the ground"],
  ], "{name} came home and stood in the hall for a minute, the old way, out of habit. Then they went and sat down. They've earned it. Tom's earned it."],
]);

export const SAGAS: Arc[] = [...JOB, ...BAND, ...GERALD, ...TOAST, ...CASE, ...ROCKET, ...KEVIN, ...TWINE, ...RACE, ...FILM];
