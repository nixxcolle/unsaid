import { useEffect, useState, useRef } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { motion, MotionConfig } from "motion/react";
import { Eye, Send, Mail, Heart, X } from "lucide-react";
import { Paper } from "../components/Letters";
import { SongPicker } from "../components/SongPicker";
import { Voice } from "../components/Voice";
import { useApp } from "../hooks/state";
import type { Track, Letter } from "../data/letters";
import "../styles/compose.css";

export default function Compose() {
  const { username } = useParams(),
    [params] = useSearchParams(),
    { data: d, publish } = useApp();
  const [name, setName] = useState(""),
    [body, setBody] = useState(""),
    [song, setSong] = useState<Track>(),
    [voice, setVoice] = useState<string>(),
    [busy, setBusy] = useState(false),
    [done, finish] = useState(false),
    [error, setError] = useState("");
  const preview = useRef<HTMLDialogElement>(null),
    transferred = useRef<string>(undefined);
  useEffect(
    () => () => {
      if (voice && voice !== transferred.current) URL.revokeObjectURL(voice);
    },
    [voice],
  );
  const mine = username === d.username,
    stranger = !username && params.get("for") === "A stranger";
  const draft: Letter = {
    id: 0,
    body,
    name: name.trim() || "Anonymous",
    song,
    voice,
    paper: 0,
    count: 0,
    recipient: username,
  };
  const ready = !!body.trim() && !busy;
  function send() {
    if (!ready || done) return;
    try {
      if (!stranger) {
        publish({ ...draft, id: Date.now() });
        transferred.current = voice;
      }
      finish(true);
      window.scrollTo(0, 0);
    } catch {
      setError(
        "Local storage is full. Your draft is still here. Free some browser space and try again.",
      );
    }
  }
  if (done)
    return (
      <MotionConfig reducedMotion="user">
        <section
          className="panel narrow stack text-center success"
          role="status"
        >
          <motion.div
            className="seal"
            initial={{ scale: 0.35, y: 32, rotate: -18 }}
            animate={{ scale: 1, y: 0, rotate: 0 }}
            transition={{ type: "spring", bounce: 0.36 }}
          >
            <Mail />
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.25 }}
            >
              <Heart />
            </motion.span>
          </motion.div>
          <h1>Letter sent</h1>
          <p>
            {username
              ? "Private demo for @" +
                username +
                ". Saved only in this browser."
              : stranger
                ? "Practice send complete. No letter was delivered."
                : "Your letter is now on Letters for Everyone in this browser."}
          </p>
          <Link
            className="btn primary"
            to={
              stranger
                ? "/random"
                : username
                  ? mine
                    ? "/inbox"
                    : "/"
                  : "/letters"
            }
          >
            {stranger
              ? "Discover another letter"
              : username
                ? mine
                  ? "View inbox"
                  : "Back home"
                : "View letter wall"}
          </Link>
        </section>
      </MotionConfig>
    );
  return (
    <section className="composer narrow">
      <div className="text-center">
        {username && (
          <>
            {mine && d.photo && !d.private ? (
              <img className="avatar" alt="" src={d.photo} />
            ) : (
              <div className="avatar">{username[0].toUpperCase()}</div>
            )}
            <small>@{username}</small>
          </>
        )}
        <h1>
          {username
            ? "Write to " + (mine && !d.private ? d.name : username)
            : stranger
              ? "A Letter for a Stranger"
              : "Write a letter"}
        </h1>
        <p>
          {username
            ? "Private letter · Only for @" + username
            : stranger
              ? "A practice letter for a stranger"
              : "For the public wall · Letters for Everyone"}
        </p>
      </div>
      <form
        className="panel stack"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label>
          Name <span>(optional)</span>
          <input
            autoComplete="off"
            placeholder="Nickname or Anonymous"
            value={name}
            onChange={(e) => setName(e.target.value)}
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
        <div className="attachments">
          <SongPicker
            initial={params.has("song")}
            song={song}
            choose={setSong}
          />
          <div id="voice">
            <Voice busy={setBusy} url={voice} set={setVoice} />
          </div>
        </div>
        <small>
          Demo only ·{" "}
          {stranger
            ? "No real delivery."
            : "Letters stay in this browser. Voice notes last until refresh."}
        </small>
        {error && <small role="alert">{error}</small>}
        <div className="formActions">
          <button
            className="btn"
            type="button"
            disabled={!ready}
            onClick={() => {
              document.querySelector<HTMLAudioElement>("#voice audio")?.pause();
              preview.current?.showModal();
            }}
          >
            <Eye />
            Preview
          </button>
          <button className="btn primary" disabled={!ready}>
            <Send />
            Send Letter
          </button>
        </div>
      </form>
      <dialog
        aria-label="Letter preview"
        ref={preview}
        onClose={() => preview.current?.querySelector("audio")?.pause()}
        onClick={(e) => {
          if (e.target === preview.current) preview.current.close();
        }}
      >
        <div className="panel">
          <div className="row justify-between mb-3">
            <strong>Letter preview</strong>
            <button
              aria-label="Close preview"
              onClick={() => preview.current?.close()}
            >
              <X />
            </button>
          </div>
          <div className="opening">
            <div className="flap" />
            <Paper item={draft} />
          </div>
        </div>
      </dialog>
    </section>
  );
}
