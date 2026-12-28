import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Send, Music, Check, Mail } from "lucide-react";
import { motion } from "motion/react";
import { categories, papers, songs } from "../data/letters";
import { Paper, Song } from "../components/Letters";
import { Voice } from "../components/Voice";
import { useApp } from "../hooks/state";
export default function Compose() {
  const { username } = useParams(),
    [params] = useSearchParams(),
    { data: d } = useApp();
  const [title, setTitle] = useState(""),
    [body, setBody] = useState(""),
    [category, setCategory] = useState(categories[0]),
    [paper, setPaper] = useState(0),
    [song, setSong] = useState<number>(),
    [busy, setBusy] = useState(false),
    [voice, setVoice] = useState<string>(),
    [picker, show] = useState(params.has("song")),
    [done, finish] = useState(false),
    [target, to] = useState(params.get("for") || "Someone");
  const mine = username === d.username;
  if (done)
    return (
      <section className="panel narrow text-center">
        <motion.div
          className="flex justify-center"
          initial={{ y: 60, scale: 0.3 }}
          animate={{ y: 0, scale: 1 }}
        >
          <Mail size={60} />
          <Check />
        </motion.div>
        <h1>Letter sent</h1>
        <p>This was a practice send. Nothing was delivered or uploaded.</p>
        <Link
          className="btn primary"
          to={
            target === "Everyone"
              ? "/letters"
              : target === "A stranger"
                ? "/random"
                : "/"
          }
        >
          Continue
        </Link>
      </section>
    );
  return (
    <>
      <div className="text-center">
        {username && (
          <>
            {mine && d.photo && !d.private ? (
              <img className="avatar" src={d.photo} />
            ) : (
              <div className="avatar">{username[0].toUpperCase()}</div>
            )}
            <small>@{username}</small>
          </>
        )}
        <h1>
          {username
            ? "Write to " + (mine && !d.private ? d.name : username)
            : "Write a letter"}
        </h1>
        {username && (
          <p>
            {mine && !d.private
              ? d.bio
              : "Leave a little kindness, anonymously."}
          </p>
        )}
      </div>
      <form
        className="split"
        onSubmit={(e) => {
          e.preventDefault();
          if (busy || !body.trim()) return;
          finish(true);
          window.scrollTo(0, 0);
        }}
      >
        <div className="panel stack">
          {!username && (
            <>
              <label>
                To
                <select value={target} onChange={(e) => to(e.target.value)}>
                  {["Someone", "Everyone", "A stranger"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              {target === "Someone" && (
                <input
                  aria-label="Recipient"
                  required
                  pattern="[a-zA-Z0-9_]+"
                  placeholder="Recipient username"
                  defaultValue={d.username}
                />
              )}
            </>
          )}
          <label>
            Title
            <input
              value={title}
              maxLength={100}
              placeholder="A little something…"
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label>
            Message
            <textarea
              required
              rows={6}
              maxLength={4000}
              placeholder="Dear you,"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </label>
          <label>
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>Paper</legend>
            <div className="row wrap">
              {papers.map((p, i) => (
                <button
                  className={"chip p" + i}
                  aria-pressed={paper === i}
                  key={p}
                  type="button"
                  onClick={() => setPaper(i)}
                >
                  {p}
                </button>
              ))}
            </div>
          </fieldset>
          {song != null ? (
            <div className="row justify-between">
              <Song index={song} />
              <button type="button" onClick={() => setSong(undefined)}>
                Remove song
              </button>
            </div>
          ) : (
            <button className="btn" type="button" onClick={() => show(!picker)}>
              <Music />
              {picker ? "Close songs" : "Dedicate a song"}
            </button>
          )}
          {picker &&
            songs.map(([s], i) => (
              <button
                type="button"
                key={s}
                onClick={() => {
                  setSong(i);
                  show(false);
                }}
              >
                <Song index={i} />
              </button>
            ))}
          <div id="voice" />
          <Voice busy={setBusy} url={voice} set={setVoice} />
        </div>
        <div className="stack lg:sticky lg:top-6">
          <div className="eyebrow">Live preview</div>
          <Paper
            item={{
              title,
              body,
              category,
              paper,
              song,
              voice,
              id: -1,
              count: 0,
            }}
          />
          <small>
            Demo only · Your letter stays on this page. Stop recording before
            sending to include your voice.
          </small>
          <button className="btn primary" disabled={busy || !body.trim()}>
            <Send />
            Send anonymously
          </button>
        </div>
      </form>
    </>
  );
}
