export type Track = {
  title: string;
  artist: string;
  art?: string;
  link?: string;
};
export type Letter = {
  id: number;
  name: string;
  body: string;
  paper: number;
  song?: Track;
  voice?: string;
  count: number;
  recipient?: string;
};
const names = [
  "Bluebird",
  "Anonymous",
  "Sunday",
  "A new neighbor",
  "June",
  "Window seat",
  "Anonymous",
  "Night owl",
  "Fern",
  "Faraway",
];
export const letters: Letter[] = [
  "I passed our old bus stop this morning. Someone painted the bench blue. I sat there for a minute and let three buses go by.",
  "I found your tiny drawings in my textbook. A whole row of sleepy cats, each with a different hat. Thank you for making even exam week feel light.",
  "I think I knew when you saved me the first pancake. The one that always comes out a little crooked, crispy at the edges. You remembered it was my favorite.",
  "The first night in my new place I ate dinner on the floor. Now there’s a crowded table in that very spot. Give it time.",
  "I still add songs to the playlist we made for that road trip. Maybe one day we’ll get around to the second half of the drive.",
  "You were two rows ahead of me on the train, reading the last page first. I wish I’d asked you why.",
  "I keep your spare key next to mine. Such a small thing to carry around, being trusted by someone.",
  "You remembered my name and how I take my coffee on a day when I felt invisible. I hope someone did the same for you.",
  "The basil on my windowsill came back today. I had almost thrown the pot away. I thought you might like to hear that.",
  "I miss the way we could spend an entire afternoon together doing absolutely nothing. Call me next time you fold laundry.",
].map((body, id) => ({
  name: names[id],
  body,
  id,
  paper: id % 4,
  song:
    id === 0
      ? { title: "Afterglow", artist: "Luna Ellis" }
      : id === 4
        ? { title: "Paper Boats", artist: "The Slow Hours" }
        : undefined,
  voice: id === 0 ? import.meta.env.BASE_URL + "note.wav" : undefined,
  count: 12 + id * 4,
}));
