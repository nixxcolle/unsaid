import { useState } from "react";
import { Link } from "react-router-dom";
import { Shuffle, Feather, Search, MailOpen, Bookmark } from "lucide-react";

import { useApp } from "../hooks/state";
import { LetterCard } from "../components/Letters";
export function Browse({ mode }: { mode: string }) {
  const { data: d, wallLetters, inboxLetters } = useApp(),
    [q, search] = useState(""),
    [filter, set] = useState("All");
  const inbox = mode === "Inbox",
    wall = mode === "Letters for Everyone";
  const source = inbox
    ? inboxLetters
    : wall
      ? wallLetters
      : wallLetters.filter((l) => d.saved.includes(l.id));
  const list = source.filter(
    (l) =>
      (inbox ? l.name + " " + l.body : l.name)
        .toLowerCase()
        .includes(q.trim().toLowerCase()) &&
      (filter === "All" ||
        (filter === "Unread" && !d.read.includes(l.id)) ||
        (filter === "Songs" && l.song != null) ||
        (filter === "Voice" && l.voice)),
  );
  return (
    <>
      <div className="wallHead">
        <div className="ornament">
          {wall ? <MailOpen /> : inbox ? <MailOpen /> : <Bookmark />}
        </div>
        <h1>{mode}</h1>
        <p>
          {wall
            ? "Find a letter written for your name."
            : inbox
              ? "Private letters sent to your personal link."
              : "Public letters you want to revisit."}
        </p>
        <div className="wallTools">
          <label className="findLetter">
            <Search />
            <input
              type="search"
              aria-label={inbox ? "Search inbox" : "Search by recipient name"}
              placeholder={
                inbox ? "Search inbox…" : "Search by recipient name…"
              }
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <Link className="btn primary" to="/write">
            <Feather />
            Write a Letter
          </Link>
        </div>
      </div>
      {inbox && (
        <div className="row wrap mb-6">
          {["All", "Unread", "Songs", "Voice"].map((f) => (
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
      )}
      <div className="cards">
        {list.map((l) => (
          <LetterCard item={l} inbox={inbox} key={l.id} />
        ))}
      </div>
      {!list.length && (
        <section role="status" className="panel empty">
          <MailOpen />
          <h3>
            {q.trim()
              ? "No letters found"
              : wall || inbox
                ? "No letters here yet"
                : "No saved letters yet"}
          </h3>
          <p>
            {q.trim()
              ? "Try a shorter name or a different spelling."
              : inbox
                ? "Share your link or change the inbox filter."
                : "Use the bookmark on a public letter to keep it here."}
          </p>
          {q || filter !== "All" ? (
            <button
              className="btn"
              onClick={() => {
                search("");
                set("All");
              }}
            >
              Reset search
            </button>
          ) : (
            <Link className="btn" to={inbox ? "/dashboard" : "/letters"}>
              {inbox ? "Find my link" : "Explore letters"}
            </Link>
          )}
        </section>
      )}
    </>
  );
}
export function Random() {
  const { wallLetters } = useApp();
  const [id, set] = useState(() =>
    Math.floor(Math.random() * wallLetters.length),
  );
  return (
    <div className="narrow stack">
      <h1>A Letter for a Stranger</h1>
      <LetterCard key={id} item={wallLetters[id]} full />
      <div className="row wrap">
        <button
          className="btn"
          onClick={() =>
            set(
              (id + 1 + Math.floor(Math.random() * (wallLetters.length - 1))) %
                wallLetters.length,
            )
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
