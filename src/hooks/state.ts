import { letters, type Letter } from "../data/letters";
import { createContext, useContext, useState } from "react";
const defaults = {
  posts: [] as Letter[],
  name: "Maya Brooks",
  username: "maya",
  bio: "Collecting little moments and handwritten notes.",
  photo: "",
  dark: false,
  alerts: true,
  private: false,
  logged: false,
  read: [2, 3],
  saved: [1, 5],
  liked: [] as number[],
  deleted: [] as number[],
};
export function useModel() {
  const [data, set] = useState<typeof defaults>(() => ({
    ...defaults,
    ...JSON.parse(localStorage.getItem("unsaid") || "{}"),
  }));
  function update(patch: Partial<typeof defaults>) {
    const next = { ...data, ...patch };
    localStorage.setItem("unsaid", JSON.stringify(next));
    set(next);
  }
  function toggle(key: "read" | "saved" | "liked" | "deleted", id: number) {
    const a = data[key];
    update({
      ...(key === "deleted"
        ? { saved: data.saved.filter((x) => x !== id) }
        : {}),
      [key]: a.includes(id) ? a.filter((x) => x !== id) : [...a, id],
    });
  }
  // Blob URLs only work in this document. Never serialize them with the letter.
  const [audio, setAudio] = useState<Record<number, string>>({});
  function publish({ voice, ...letter }: Letter) {
    update({ posts: [letter, ...data.posts] });
    if (voice) setAudio((prev) => ({ ...prev, [letter.id]: voice }));
  }
  const posts = data.posts.map((l) => ({ ...l, voice: audio[l.id] }));
  const wallLetters = [
    ...posts.filter((l) => !l.recipient),
    ...letters.slice(4),
  ];
  const inboxLetters = [
    ...posts.filter((l) => l.recipient === data.username),
    ...letters.slice(0, 4),
  ].filter((l) => !data.deleted.includes(l.id));
  return { data, update, toggle, publish, wallLetters, inboxLetters };
}
export const Context = createContext<ReturnType<typeof useModel>>(null!);
export const useApp = () => useContext(Context);
