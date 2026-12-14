// ================================================================
//  IMPOSTER WORD LIST
//  Every word has a hint for the imposter.
//  A good hint points in the right direction but is NOT obvious.
//    Bad:  Pizza -> "Italian food with cheese"
//    Good: Pizza -> "Round"
//  Add words: { w: "Word", h: "Hint" },
// ================================================================
const CATEGORIES = {
  Food: {
    emoji: "🍕",
    words: [
      { w: "Pizza", h: "Round" },
      { w: "Sushi", h: "Raw" },
      { w: "Burger", h: "Stack" },
      { w: "Pasta", h: "Boil" },
      { w: "Ice cream", h: "Melt" },
      { w: "Chocolate", h: "Brown" },
      { w: "Popcorn", h: "Movie night" },
      { w: "Fries", h: "Salt" },
      { w: "Pancakes", h: "Morning" },
      { w: "Soup", h: "Spoon" },
      { w: "Banana", h: "Yellow" },
      { w: "Kebab", h: "Late night" },
      { w: "Salad", h: "Bowl" },
      { w: "Cake", h: "Candles" },
      { w: "Eggs", h: "Shell" },
    ],
  },
  Places: {
    emoji: "📍",
    words: [
      { w: "Beach", h: "Summer" },
      { w: "Airport", h: "Waiting" },
      { w: "Hospital", h: "White" },
      { w: "School", h: "Bell" },
      { w: "Cinema", h: "Dark" },
      { w: "Gym", h: "Sweat" },
      { w: "Library", h: "Quiet" },
      { w: "Club", h: "Bass" },
      { w: "Supermarket", h: "Trolley" },
      { w: "Zoo", h: "Cage" },
      { w: "Church", h: "Sunday" },
      { w: "Train station", h: "Delay" },
      { w: "Hotel", h: "Key" },
      { w: "Swimming pool", h: "Chlorine" },
      { w: "Restaurant", h: "Tip" },
    ],
  },
  Animals: {
    emoji: "🦁",
    words: [
      { w: "Lion", h: "Golden" },
      { w: "Penguin", h: "Tuxedo" },
      { w: "Snake", h: "Silent" },
      { w: "Elephant", h: "Memory" },
      { w: "Giraffe", h: "Tall" },
      { w: "Dog", h: "Loyal" },
      { w: "Cat", h: "Nine" },
      { w: "Shark", h: "Deep" },
      { w: "Monkey", h: "Swing" },
      { w: "Owl", h: "Night" },
      { w: "Bee", h: "Busy" },
      { w: "Horse", h: "Saddle" },
      { w: "Dolphin", h: "Smart" },
      { w: "Spider", h: "Corner" },
      { w: "Frog", h: "Jump" },
    ],
  },
  Jobs: {
    emoji: "👩‍⚕️",
    words: [
      { w: "Doctor", h: "White" },
      { w: "Police officer", h: "Blue" },
      { w: "Teacher", h: "Board" },
      { w: "Chef", h: "Hat" },
      { w: "Pilot", h: "Clouds" },
      { w: "Firefighter", h: "Red" },
      { w: "Barber", h: "Mirror" },
      { w: "DJ", h: "Night" },
      { w: "Dentist", h: "Smile" },
      { w: "Lawyer", h: "Suit" },
      { w: "Farmer", h: "Early" },
      { w: "Mechanic", h: "Oil" },
      { w: "Nurse", h: "Shift" },
      { w: "Taxi driver", h: "Meter" },
      { w: "Influencer", h: "Likes" },
    ],
  },
  Sports: {
    emoji: "⚽",
    words: [
      { w: "Football", h: "Grass" },
      { w: "Basketball", h: "Tall" },
      { w: "Tennis", h: "Love" },
      { w: "Boxing", h: "Gloves" },
      { w: "Swimming", h: "Goggles" },
      { w: "Skiing", h: "Mountain" },
      { w: "Golf", h: "Quiet" },
      { w: "Bowling", h: "Shoes" },
      { w: "Volleyball", h: "Beach" },
      { w: "Cycling", h: "Chain" },
      { w: "Running", h: "Breath" },
      { w: "Chess", h: "King" },
      { w: "Darts", h: "Pub" },
      { w: "Surfing", h: "Board" },
      { w: "Ice hockey", h: "Cold" },
    ],
  },
  Things: {
    emoji: "📱",
    words: [
      { w: "Phone", h: "Pocket" },
      { w: "Toothbrush", h: "Morning" },
      { w: "Umbrella", h: "Grey" },
      { w: "Mirror", h: "Bathroom" },
      { w: "Key", h: "Lost" },
      { w: "Pillow", h: "Soft" },
      { w: "Candle", h: "Romantic" },
      { w: "Headphones", h: "Bus" },
      { w: "Wallet", h: "Empty" },
      { w: "Clock", h: "Wall" },
      { w: "Sunglasses", h: "Cool" },
      { w: "Backpack", h: "Shoulders" },
      { w: "Lamp", h: "Switch" },
      { w: "TV remote", h: "Couch" },
      { w: "Charger", h: "Percent" },
    ],
  },
};

// your own words (added on the setup screen, saved on this phone).  "Word | hint"
if (window.GN) GN.custom("imposter", (l) => {
  if (!l.length) { delete CATEGORIES.Mine; return; }
  CATEGORIES.Mine = { emoji: "✏️", words: l.map((x) => { const [w, h] = x.split("|").map((s) => s.trim()); return { w, h: h || "No hint this time" }; }) };
});
