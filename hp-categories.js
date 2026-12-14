// ================================================================
//  HOT POTATO – CATEGORIES + PENALTIES
//  Each category finishes the sentence "Name a…"
//  Add a new line:  "Pizza topping",
// ================================================================
const HP_CATEGORIES = [
  "Food",
  "Drink",
  "Fruit or vegetable",
  "Car brand",
  "Fashion brand",
  "Country",
  "City",
  "Animal",
  "Movie",
  "TV series",
  "Singer or rapper",
  "Song",
  "Football club",
  "Sport",
  "Job",
  "Thing in a kitchen",
  "Thing in a bathroom",
  "School subject",
  "App",
  "Video game",
  "Body part",
  "Colour",
  "Pizza topping",
  "Snack or sweet",
  "Hobby",
  "Musical instrument",
  "Thing that's cold",
  "Superhero or villain",
  "Word that starts with S",
  "Board or card game",
];

const HP_SPICY = [
  "Pickup line",
  "Thing you do on a first date",
  "Excuse to leave a bad date",
  "Party drink",
  "Thing you find in a club",
  "Reason to text your ex",
  "Dating app red flag",
  "Celebrity crush",
];

// {name} = the loser, {cat} = the category of the round
const HP_PENALTIES = [
  "{name}: name 3 more in 5 seconds, or do 10 squats.",
  "{name} starts the next round with a funny accent.",
  "{name}: do your best robot dance for 10 seconds.",
  "{name}: compliment every player, one by one.",
  "{name} has to speak in third person until the next round.",
  "{name}: show the last photo in your camera roll.",
  "{name}: hold a plank until the next round starts.",
  "{name}: sing the chorus of any song.",
  "{name}: let the group pick your next profile picture pose.",
  "{name}: tell an embarrassing story in 20 seconds.",
  "{name}: do 5 push-ups.",
  "{name}: act like a chicken for 10 seconds.",
];

// your own categories (added on the setup screen, saved on this phone)
let HP_MINE = [];
if (window.GN) GN.custom("hot-potato", (l) => {
  for (let i = HP_CATEGORIES.length - 1; i >= 0; i--) if (HP_MINE.includes(HP_CATEGORIES[i])) HP_CATEGORIES.splice(i, 1);
  HP_MINE = l.filter((c) => !HP_CATEGORIES.includes(c)); HP_MINE.slice().reverse().forEach((c) => HP_CATEGORIES.unshift(c));
});
