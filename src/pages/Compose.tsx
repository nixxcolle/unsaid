import { useEffect, useState, useRef } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { motion, MotionConfig } from "motion/react";
import { Eye, Send, Mail, Heart, X, Lock, Globe, Link2 } from "lucide-react";
import { Paper } from "../components/Letters";
import { SongPicker } from "../components/SongPicker";
import { Voice } from "../components/Voice";
import { useApp } from "../hooks/state";
import type { Track, Letter } from "../data/letters";
import "../styles/compose.css";

function parseLink(text: string) {
  const raw = text.trim();
  if (!raw || /[?#@\\\s]/.test(raw)) return;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
    const path =
      url.origin === location.origin &&
      url.pathname.startsWith(import.meta.env.BASE_URL)
        ? url.pathname.slice(import.meta.env.BASE_URL.length)
        : url.origin === "https://unsaid.app"
          ? url.pathname.slice(1)
          : "";
    return /^to\/([a-z0-9_]{1,24})\/?$/i.exec(path)?.[1];
  } catch {
    return;
  }
}
export default function Compose() {
  const { username: direct } = useParams(),
    [params] = useSearchParams(),
    { data: d, publish, find } = useApp();
  const profile = direct ? find(direct) : undefined;
  const [link, setLink] = useState(
    direct ? location.origin + import.meta.env.BASE_URL + "to/" + direct : "",
  );
  const [name, setName] = useState(
      profile && !profile.private ? profile.name : direct || "",
    ),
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
  const account = find(parseLink(link) || ""),
    username = account?.username,
    invalid = !!link.trim() && !account;
  const mine = username === d.username,
    stranger = !direct && params.get("for") === "A stranger";
  const visibility = invalid
    ? "Invalid link"
    : account
      ? "Private · @" + username
      : "Public · Letters for Everyone";
  const draft: Letter = {
    id: 0,
    body,
    name: name.trim(),
    song,
    voice,
    paper: 0,
    count: 0,
    recipient: account?.id,
  };
  const ready = !!name.trim() && !!body.trim() && !invalid && !busy;
  function send() {
    if (!ready || done) return;
    try {
      publish({ ...draft, id: Date.now() });
      transferred.current = voice;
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
              : "Your letter is now on Letters for Everyone in this browser."}
          </p>
          <Link
            className="btn primary"
            to={username ? (mine ? "/inbox" : "/") : "/letters"}
          >
            {username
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
        <div className="ornament">
          <Heart />
        </div>
        <h1>{stranger ? "A Letter for a Stranger" : "Write a letter"}</h1>
        <p>Your name stays off the page.</p>
        {direct && account && (
          <div className="mt-4">
            {!account.private && account.photo && (
              <img className="avatar" alt="" src={account.photo} />
            )}
            <strong>@{account.username}</strong>
            {!account.private && <small>{account.bio}</small>}
          </div>
        )}
      </div>
      <form
        className="panel stack"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <label>
          To
          <input
            autoComplete="off"
            placeholder="Recipient’s name"
            name="recipientName"
            required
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
        <div className="privacy">
          <label>
            <Link2 />
            Recipient’s link <span>(optional)</span>
            <input
              autoComplete="off"
              aria-invalid={invalid}
              placeholder="unsaid.app/to/risajune"
              value={link}
              onChange={(e) => setLink(e.target.value)}
            />
          </label>
          <div role="status" className="row audience">
            {link.trim() ? <Lock /> : <Globe />}
            {visibility}
          </div>
          <small>
            {invalid
              ? "Enter a link for a local account, such as unsaid.app/to/risajune, or clear this field to publish publicly."
              : account
                ? "Only this profile’s inbox shows the letter. Demo privacy is simulated on this device."
                : "Leave the link blank to post publicly. A dedication alone doesn’t make a letter private."}
          </small>
        </div>
        <small>Browser-only demo · Voice notes last until refresh.</small>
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
            Preview Letter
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
            <strong>{visibility}</strong>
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
