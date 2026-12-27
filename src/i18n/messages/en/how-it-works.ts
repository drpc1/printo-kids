import type { Translation } from "../../message.ts";
import type { howItWorks as source } from "../pl/how-it-works.ts";

export const howItWorks = {
  "howItWorks.pageTitle": "PrintoKids - How it works",
  "howItWorks.heading": "How it works",
  "howItWorks.group.settings": "Settings and rules",
  "howItWorks.group.cards": "Cards",
  "howItWorks.group.goodToKnow": "Good to know",
  "howItWorks.openCard": "Open {title}",

  "howItWorks.onScreen.title": "Cards on screen",
  "howItWorks.onScreen.intro":
    "The child can solve some cards on the screen of a phone, tablet or computer, without printing. You choose the card, the level and the settings, generate the card and tap ‘Solve on screen’, then hand the device to the child. The game view fills the whole screen and has no text to read. You leave it with the arrow in the top left corner or the Back button; while a game is in progress, it first asks whether you are sure.",
  "howItWorks.onScreen.play":
    "The child taps the answers and checks the card with the ✓ button, and the chosen character praises a correct answer. The game saves nothing, neither in the profile nor on the device, and printing the card works as always.",
  "howItWorks.onScreen.speaker":
    "If the browser has an English voice, there is a speaker button next to the exit arrow: one tap reads the card’s instruction aloud, a second tap stops it. On the ‘Clock’ card with 24-hour times, a small speaker also reads the part of the day, for example ‘in the morning’. Without an English voice there are no speaker buttons.",
  "howItWorks.onScreen.cards":
    "These cards carry the ‘{tag}’ tag on their thumbnail in the catalogue, and the ‘{switch}’ switch under the chips above the catalogue shows only them; it works together with the chosen skill. Today they are: {titles}.",

  "howItWorks.character.title": "Character and your own picture",
  "howItWorks.character.onCards":
    "On the maze the character stands at the start. On the other cards it stands next to the instruction and ‘says’ it in a speech bubble. The character is a decoration: it does not change the task, the answer or the difficulty, and it prints in colour.",
  "howItWorks.character.ownImage":
    "Instead of a character from the catalogue you can choose ‘Your own picture’ in the character list: in the ‘Character’ choice on a card’s bar, when you create a profile and for the favourite character. Pick a file from your device, for example a photo of the child or one of their drawings (JPEG, PNG, WebP or HEIC, up to 8 MB). The picture stays in the browser and is not sent to a server. It can also be the profile’s favourite character.",

  "howItWorks.levels.title": "Levels",
  "howItWorks.levels.rules":
    "You choose the level on the bar of each card. A card has either easy, medium and hard levels or numbers (Level 1, 2, 3…). Each level has a short description of what changes. Levels do not grade the child, and the numbers and names cannot be compared between cards. Only the ‘Maze’, ‘Symmetry’, ‘Sequences’ and ‘Graphic dictation’ cards show a typical age, as a hint for your first choice. The levels of each card are in its row below, in the ‘Cards’ group.",

  "howItWorks.profile.title": "Child profile and favourite character",
  "howItWorks.profile.remembers":
    "A profile is a name and a favourite character. The profile remembers the bar settings of each card by itself (level, colours, category and others), so on the next visit the bar is just as the child last left it. Every change is saved straight away, with no ‘Save’ button. Without a profile, the device remembers the last settings separately for each card. Printing does not need a profile.",
  "howItWorks.profile.favorite":
    "The favourite character only changes when you change it on purpose: in the profile window or with ‘Set as favourite’ under the character list on the bar. A different character chosen on the bar lasts only until the end of your visit to that page, and the favourite comes back next time.",

  "howItWorks.seasons.title": "Seasons and special occasions",
  "howItWorks.seasons.windows":
    "Some characters and object categories are on the lists only on their own days, going by the date on the device. In spring (1 March to 31 May) the character list has the Stork, the Butterfly and the Bee, in summer (1 June to 31 August) the Ladybird and the Crab, and in autumn (1 September to 30 November) the Hedgehog, the Fox and the Squirrel. From 1 December to 6 January Father Christmas and the Reindeer join them, and the category bar on the ‘Symmetry’, ‘Nonogram’, ‘Graphic dictation’ and ‘Copy the picture’ cards has the ‘Christmas’ category. From 1 December to the end of February the list also has the Snowman, the Penguin and the Polar bear, and the bar has the ‘Winter’ category. From 1 March to 31 May the bar also has the ‘Spring’ category (Easter egg, crocus, daisy, beehive, tulip, ladybird, stork, watering can), and from 1 June to 31 August the ‘Summer’ category (sun, watermelon, beach umbrella, starfish, tent, crab, sailing boat, bucket and spade, flamingo, as well as strawberry, pineapple, lighthouse and ice-cream cone).",
  "howItWorks.seasons.events":
    "Around special occasions the character list also has characters for the occasion, from two weeks before the day until the day after it: Grandma and Grandpa (Grandparents’ Day, 7 to 23 January), the Teddy bear and Cupid (Valentine’s Day, 31 January to 15 February), the Bunny and the Chick (Easter, 8 March to 30 April), Mum (12 to 27 May), the Teddy bear with a balloon (Children’s Day, 18 May to 2 June), Dad (9 to 24 June), the Owl and the Boy and the Girl with a school bag (back to school, 15 August to 7 September), and the Ghost, the Bat and the Spider on a thread (Halloween, 17 October to 1 November). The Teddy bear is also on the list from 11 to 26 November, for Teddy Bear Day.",
  "howItWorks.seasons.outside":
    "Outside its days a character is not on the list, but a saved favourite or the last one used stays, and ‘All’ picks from the full catalogue of objects all year round.",

  "howItWorks.data.title": "Your data",
  "howItWorks.data.onDevice":
    "Profiles, card settings and your own picture stay in the browser on this device. The app has no accounts and does not send them to a server.",
  "howItWorks.data.speaker":
    "The speaker reads the fixed sentence of the instruction in the browser’s voice. When the device has no local English voice, the browser may send that sentence to its voice service, and the sentence may reveal the card’s level and mode. The same goes for the part of the day on the ‘Clock’ card. The app does not pass on the profile, the name or any other settings.",
} satisfies Translation<typeof source>;
