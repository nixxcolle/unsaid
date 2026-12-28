import { useState } from "react";
import { Link } from "react-router-dom";
import { Shuffle, Feather } from "lucide-react";
import { categories, letters } from "../data/letters";
import { useApp } from "../hooks/state";
import { LetterCard, Paper } from "../components/Letters";
export function Browse({ mode }: { mode: string }) {
  const { data: d } = useApp(),
    [q, search] = useState(""),
    [filter, set] = useState("All");
  const inbox = mode === "Inbox",
    wall = mode === "Letters for Everyone";
  const list = letters
    .filter((l) =>
      inbox
        ? l.id < 4 && !d.deleted.includes(l.id)
        : wall
          ? l.id >= 4
          : d.saved.includes(l.id),
    )
    .filter(
      (l) =>
        (l.title + " " + l.body).toLowerCase().includes(q.toLowerCase()) &&
        (filter === "All" ||
          filter === l.category ||
          (filter === "Unread" && !d.read.includes(l.id)) ||
          (filter === "Saved" && d.saved.includes(l.id)) ||
          (filter === "Songs" && l.song != null) ||
          (filter === "Voice" && l.voice)),
    );
  return (
    <>
      <div className="row wrap justify-between">
        <h1>{mode}</h1>
        <Link
          className="btn primary"
          to={wall ? "/write?for=Everyone" : "/write"}
        >
          <Feather />
          {wall ? "Write public letter" : "Write a letter"}
        </Link>
      </div>
      <input
        className="my-5"
        type="search"
        placeholder="Search letters…"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      <div className="row wrap mb-6">
        {[
          "All",
          ...(inbox ? ["Unread", "Saved", "Songs", "Voice"] : categories),
        ].map((f) => (
          <button
            className="chip"
            key={f}
            aria-pressed={filter === f}
            onClick={() => set(f)}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="cards">
        {list.map((l) => (
          <LetterCard item={l} inbox={inbox} key={l.id} />
        ))}
      </div>
      {!list.length && <p>No letters here yet.</p>}
    </>
  );
}
export function Random() {
  const [id, set] = useState(() => 4 + Math.floor(Math.random() * 6));
  return (
    <div className="narrow stack">
      <h1>A Letter for a Stranger</h1>
      <Paper key={id} item={letters[id]} />
      <div className="row wrap">
        <button
          className="btn"
          onClick={() =>
            set(4 + ((id - 4 + 1 + Math.floor(Math.random() * 5)) % 6))
          }
        >
          <Shuffle />
          Discover another
        </button>
        <Link className="btn primary" to="/write?for=A%20stranger">
          <Feather />
          Write to a stranger
        </Link>
      </div>
    </div>
  );
}
