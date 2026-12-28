import { letters, type Letter } from "../data/letters";
import { createContext, useContext, useState, useEffect } from "react";

function account(username: string, name: string, email: string) {
  return {
    id: String(crypto.randomUUID?.() ?? Date.now()),
    username,
    name,
    email,
    bio: "",
    photo: "",
    alerts: true,
    private: false,
    read: [] as number[],
    saved: [] as number[],
    liked: [] as number[],
    deleted: [] as number[],
  };
}
type Profile = ReturnType<typeof account>;
type Store = {
  accounts: Profile[];
  active?: string;
  dark: boolean;
  posts: Letter[];
  guestLikes: number[];
};
const key = "unsaid.accounts.v2";
function initialize(): Store {
  const saved = localStorage.getItem(key);
  if (saved) return JSON.parse(saved);
  const old = JSON.parse(localStorage.getItem("unsaid") || "{}");
  const maya = {
    ...account("maya", "Maya Brooks", "maya@example.com"),
    id: "maya",
    bio: "Collecting little moments and handwritten notes.",
    read: [2, 3],
  };
  const risa = {
    ...account("risajune", "Risa June", "risajune@example.com"),
    id: "risajune",
  };
  const accounts = [maya, risa];
  const username = old.username?.toLowerCase() || "maya";
  const current =
    accounts.find((a) => a.username === username) ||
    account(username, old.name, username + "@example.com");
  if (!accounts.includes(current)) accounts.push(current);
  for (const field of [
    "name",
    "photo",
    "bio",
    "alerts",
    "private",
    "liked",
    "read",
    "deleted",
  ] as const)
    if (old[field] != null) Object.assign(current, { [field]: old[field] });
  const posts: Letter[] = (old.posts || []).map((l: Letter) => ({
    ...l,
    name: l.recipient || "Someone",
    recipient: l.recipient
      ? accounts.find((a) => a.username === l.recipient!.toLowerCase())?.id ||
        "unassigned"
      : undefined,
  }));
  current.saved = (old.saved || []).filter(
    (id: number) =>
      letters.slice(4).some((l) => l.id === id) ||
      posts.some((l) => l.id === id && !l.recipient),
  );
  return {
    accounts,
    active: old.logged ? current.id : undefined,
    dark: !!old.dark,
    posts,
    guestLikes: [],
  };
}
export function useModel() {
  const [store, set] = useState(initialize);
  const [audio, setAudio] = useState<Record<number, string>>({});
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) set(initialize());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const users = store.accounts;
  const current = users.find((a) => a.id === store.active);
  const data = {
    ...(current || users[0]),
    logged: !!current,
    dark: store.dark,
    liked: current?.liked || store.guestLikes,
    saved: current?.saved || [],
  };
  const find = (name: string) =>
    users.find((a) => a.username === name.toLowerCase());
  function commit(patch: Partial<Store>) {
    const next = { ...store, ...patch };
    localStorage.setItem(key, JSON.stringify(next));
    set(next);
  }
  function update({ logged, dark, ...profile }: Partial<typeof data>) {
    if (logged === false) return commit({ active: undefined });
    if (dark !== undefined) return commit({ dark });
    if (!current) return;
    commit({
      accounts: users.map((a) => (a === current ? { ...a, ...profile } : a)),
    });
  }
  function signIn(email: string) {
    const user = users.find((a) => a.email === email.toLowerCase());
    if (!user) return false;
    commit({ active: user.id });
    return true;
  }
  function register(username: string, name: string, email: string) {
    if (find(username) || users.some((a) => a.email === email)) return false;
    const user = account(username, name, email);
    commit({ active: user.id, accounts: [...users, user] });
    return true;
  }
  function toggle(field: "read" | "saved" | "liked" | "deleted", id: number) {
    const list = data[field];
    const next = list.includes(id)
      ? list.filter((n) => n !== id)
      : [...list, id];
    if (!current) {
      if (field === "liked") commit({ guestLikes: next });
      return;
    }
    update({ [field]: next });
  }
  function publish({ voice, ...letter }: Letter) {
    if (
      !current ||
      !letter.name.trim() ||
      !letter.body.trim() ||
      (letter.recipient && !users.some((a) => a.id === letter.recipient))
    )
      throw Error("Invalid letter");
    commit({ posts: [letter, ...store.posts] });
    if (voice) setAudio((prev) => ({ ...prev, [letter.id]: voice }));
  }
  const posts = store.posts.map((l) => ({ ...l, voice: audio[l.id] }));
  const counts = new Map<number, number>();
  for (const likes of [...users.map((a) => a.liked), store.guestLikes])
    for (const id of likes) counts.set(id, (counts.get(id) || 0) + 1);
  const wallLetters = [
    ...posts.filter((l) => !l.recipient),
    ...letters.slice(4),
  ].map((l) => ({ ...l, count: l.count + (counts.get(l.id) || 0) }));
  const inboxLetters = current
    ? [
        ...posts.filter((l) => l.recipient === current.id),
        ...(current.id === "maya" ? letters.slice(0, 4) : []),
      ].filter((l) => !current.deleted.includes(l.id))
    : [];
  return {
    data,
    update,
    toggle,
    publish,
    wallLetters,
    inboxLetters,
    find,
    signIn,
    register,
  };
}
export const Context = createContext<ReturnType<typeof useModel>>(null!);
export const useApp = () => useContext(Context);
