import {
  Heart,
  Bookmark,
  Music,
  Mail,
  X,
  Trash2,
  MailOpen,
  ArrowUpRight,
  Play,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useRef, useState } from "react";
import { useApp } from "../hooks/state";
import type { Track, Letter } from "../data/letters";
export function Song({ song }: { song: Track }) {
  return (
    <span className="row track">
      <span className="cover">
        <Music />
      </span>
      <span className="trackInfo">
        {song.title}
        <small>{song.artist}</small>
      </span>
      {song.link && (
        <a
          className="listen"
          href={song.link}
          target="_blank"
          rel="noreferrer"
          aria-label={"Preview " + song.title + " on Apple Music"}
        >
          <Play />
        </a>
      )}
    </span>
  );
}
export function Paper({ item: l }: { item: Letter }) {
  return (
    <article className={"paper p" + l.paper}>
      <div className="eyebrow">To</div>
      <h2>{l.name}</h2>
      <p className="whitespace-pre-wrap">{l.body}</p>
      {l.song && <Song song={l.song} />}
      {l.voice && <audio controls src={l.voice} />}
      <div className="signature">♡</div>
    </article>
  );
}
export function LetterCard({
  item: l,
  inbox = false,
  full = false,
}: {
  item: Letter;
  inbox?: boolean;
  full?: boolean;
}) {
  const { data: d, toggle } = useApp(),
    dialog = useRef<HTMLDialogElement>(null),
    [open, set] = useState(false),
    go = useNavigate(),
    loc = useLocation();
  const unread = inbox && !d.read.includes(l.id),
    liked = d.liked.includes(l.id),
    saved = d.saved.includes(l.id);
  function read() {
    if (unread) toggle("read", l.id);
    set(true);
    dialog.current?.showModal();
  }
  function save() {
    if (!d.logged) {
      go("/login", { state: { from: loc.pathname + loc.search + loc.hash } });
      return;
    }
    toggle("saved", l.id);
  }
  const actions = (
    <div className="row letterActions">
      {inbox ? (
        <>
          <button onClick={() => toggle("read", l.id)}>
            {unread ? <MailOpen /> : <Mail />}
            {unread ? "Mark read" : "Mark unread"}
          </button>
          <button
            aria-label="Delete letter"
            onClick={() => toggle("deleted", l.id)}
          >
            <Trash2 />
          </button>
        </>
      ) : (
        <>
          <button
            className="heartBtn"
            aria-label="React with heart"
            aria-pressed={liked}
            onClick={() => toggle("liked", l.id)}
          >
            <Heart />
            {l.count}
            {liked && <i aria-hidden="true">♥</i>}
          </button>
          <button
            aria-label={saved ? "Remove bookmark" : "Save letter"}
            aria-pressed={saved}
            onClick={save}
          >
            <Bookmark />
          </button>
        </>
      )}
      {!open && !full && (
        <button className="ml-auto readBtn" onClick={read}>
          Read full letter <ArrowUpRight />
        </button>
      )}
    </div>
  );
  return (
    <div className={"card letter p" + l.paper}>
      {full ? (
        <Paper item={l} />
      ) : (
        <>
          <button className="letterText" onClick={read}>
            <span className="eyebrow">{unread ? "● New · " : ""}To</span>
            <h3>{l.name}</h3>
            <p className="line-clamp-4">{l.body}</p>
          </button>
          {l.song && <Song song={l.song} />}
          {l.voice && <audio controls preload="none" src={l.voice} />}
        </>
      )}
      {actions}
      <dialog
        ref={dialog}
        aria-label={"Letter to " + l.name}
        onClose={() => set(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {open && (
          <div className="panel">
            <button
              className="ml-auto"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
            <div className="opening">
              <div className="flap" />
              <Paper item={l} />
            </div>
            {actions}
          </div>
        )}
      </dialog>
    </div>
  );
}
