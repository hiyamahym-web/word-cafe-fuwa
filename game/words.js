// Word Café — the menu. Each dish is a word to spell, with its picture.
// Words are grouped by length so the café can serve easy orders first
// and longer, fancier dishes as the day heats up.
const MENU = [
  // 3 letters — quick snacks
  { word: "TEA", food: "🍵" },
  { word: "EGG", food: "🥚" },
  { word: "JAM", food: "🍓" },
  { word: "PIE", food: "🥧" },
  // 4 letters — café staples
  { word: "MILK", food: "🥛" },
  { word: "SOUP", food: "🍲" },
  { word: "CAKE", food: "🍰" },
  { word: "RICE", food: "🍚" },
  { word: "FISH", food: "🐟" },
  { word: "PEAR", food: "🍐" },
  // 5 letters — hearty plates
  { word: "MELON", food: "🍈" },
  { word: "BREAD", food: "🍞" },
  { word: "HONEY", food: "🍯" },
  { word: "SUGAR", food: "🍬" },
  { word: "LEMON", food: "🍋" },
  { word: "PEACH", food: "🍑" },
  { word: "PASTA", food: "🍝" },
  { word: "PIZZA", food: "🍕" },
  { word: "SALAD", food: "🥗" },
  { word: "BACON", food: "🥓" },
  { word: "DONUT", food: "🍩" },
  { word: "BAGEL", food: "🥯" },
  // 6-7 letters — the chef's specials
  { word: "WAFFLE", food: "🧇" },
  { word: "COFFEE", food: "☕" },
  { word: "CHEESE", food: "🧀" },
  { word: "BUTTER", food: "🧈" },
  { word: "CARROT", food: "🥕" },
  { word: "TOMATO", food: "🍅" },
  { word: "POTATO", food: "🥔" },
  { word: "BANANA", food: "🍌" },
  { word: "ORANGE", food: "🍊" },
  { word: "COOKIE", food: "🍪" },
  { word: "MUFFIN", food: "🧁" },
  { word: "PANCAKE", food: "🥞" },
];

// The regulars. A new face walks in for every order.
const CUSTOMERS = ["🐰", "🐱", "🐶", "🐻", "🦊", "🐷", "🐸", "🐵", "🐥", "🐼", "🦉", "🐨"];

// Letters that sneak onto the counter as decoys.
const DECOY_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
