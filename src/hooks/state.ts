import { createContext, useContext, useState } from "react";
const defaults = {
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
  return { data, update, toggle };
}
export const Context = createContext<ReturnType<typeof useModel>>(null!);
export const useApp = () => useContext(Context);
