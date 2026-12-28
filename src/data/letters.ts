export const categories = [
  "Love",
  "Gratitude",
  "Longing",
  "Hope",
  "Friendship",
];
export const songs = [
  ["Afterglow", "Luna Ellis"],
  ["Paper Boats", "The Slow Hours"],
  ["Violet Rain", "June Park"],
  ["Halfway Home", "Milo Grey"],
];
export type Letter = {
  id: number;
  title: string;
  body: string;
  category: string;
  paper: number;
  song?: number;
  voice?: string;
  count: number;
};
export const letters: Letter[] = [
  [
    "The long way home",
    "I passed our old bus stop this morning. Someone painted the bench blue. I sat there for a minute and let three buses go by.",
  ],
  [
    "In the margins",
    "I found your tiny drawings in my textbook. A whole row of sleepy cats, each with a different hat. Thank you for making even exam week feel light.",
  ],
  [
    "Sunday pancakes",
    "I think I knew when you saved me the first pancake. The one that always comes out a little crooked, crispy at the edges. You remembered it was my favorite.",
  ],
  [
    "To the one starting over",
    "The first night in my new place I ate dinner on the floor. Now there’s a crowded table in that very spot. Give it time.",
  ],
  [
    "Still in my favorites",
    "I still add songs to the playlist we made for that road trip. Maybe one day we’ll get around to the second half of the drive.",
  ],
  [
    "A seat by the window",
    "You were two rows ahead of me on the train, reading the last page first. I wish I’d asked you why.",
  ],
  [
    "The spare key",
    "I keep your spare key next to mine. Such a small thing to carry around, being trusted by someone.",
  ],
  [
    "For the night shift",
    "You remembered my name and how I take my coffee on a day when I felt invisible. I hope someone did the same for you.",
  ],
  [
    "One green leaf",
    "The basil on my windowsill came back today. I had almost thrown the pot away. I thought you might like to hear that.",
  ],
  [
    "Across the ocean",
    "I miss the way we could spend an entire afternoon together doing absolutely nothing. Call me next time you fold laundry.",
  ],
].map(([title, body], id) => ({
  title,
  body,
  category: categories[[2, 1, 0, 3, 4, 2, 0, 1, 3, 4][id]],
  id,
  paper: id % 4,
  song: id % 2 ? undefined : id % 4,
  voice: id === 0 ? "/note.wav" : undefined,
  count: 12 + id * 4,
}));
export const papers = ["Ivory", "Rose", "Lavender", "Sage"];
