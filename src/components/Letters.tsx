import {
  Heart,
  Bookmark,
  Music,
  Mail,
  X,
  Trash2,
  MailOpen,
} from "lucide-react";

import { useRef, useEffect, useState } from "react";
import { useApp } from "../hooks/state";
import type { Track, Letter } from "../data/letters";
export function Song({ song }: { song: Track }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="row track">
      {song.art && song.link && !failed ? (
        <img
          loading="lazy"
          className="cover"
          alt=""
          referrerPolicy="no-referrer"
          src={song.art}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="cover">
          <Music />
        </span>
      )}
      <span className="text-left">
        {song.title}
        <small>{song.artist}</small>
        {song.link && (
          <a href={song.link} target="_blank" rel="noopener noreferrer">
            <img
              width="96"
              className="mt-1"
              alt="Get it on iTunes"
              referrerPolicy="no-referrer"
              src="https://tools.applemediaservices.com/api/badges/get-it-on-itunes/badge/en-us?size=250x83"
            />
          </a>
        )}
      </span>
    </span>
  );
}
export function Paper({ item: l }: { item: Letter }) {
  return (
    <article className={"paper p" + l.paper}>
      <div className="eyebrow">From</div>
      <h2>{l.name}</h2>
      <p className="whitespace-pre-wrap">
        {l.body || "Your words will appear here…"}
      </p>
      {l.song != null && <Song song={l.song} />}
      {l.voice && <audio controls src={l.voice} />}
      <div className="signature">♡</div>
    </article>
  );
}
export function LetterCard({
  item: l,
  inbox = false,
}: {
  item: Letter;
  inbox?: boolean;
}) {
  const { data: d, toggle } = useApp(),
    dialog = useRef<HTMLDialogElement>(null),
    [open, set] = useState(false);
  const unread = inbox && !d.read.includes(l.id);
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  const actions = (
    <div className="row">
      {inbox ? (
        <>
          <button onClick={() => toggle("read", l.id)}>
            {unread ? <MailOpen /> : <Mail />}
            {unread ? "Mark read" : "Mark unread"}
          </button>
          <button
            aria-label="Delete letter"
            onClick={() => {
              toggle("deleted", l.id);
              set(false);
            }}
          >
            <Trash2 />
          </button>
        </>
      ) : (
        <button
          aria-label="React with heart"
          aria-pressed={d.liked.includes(l.id)}
          onClick={() => toggle("liked", l.id)}
        >
          <Heart />
          {l.count + Number(d.liked.includes(l.id))}
        </button>
      )}
      <button
        className="ml-auto"
        aria-label="Save letter"
        aria-pressed={d.saved.includes(l.id)}
        onClick={() => toggle("saved", l.id)}
      >
        <Bookmark />
      </button>
    </div>
  );
  return (
    <div className={"card p" + l.paper}>
      <button
        className="text-left block w-full"
        onClick={() => {
          if (unread) toggle("read", l.id);
          set(true);
        }}
      >
        <span className="eyebrow">
          {[
            unread ? "● New" : "",
            l.song ? "♫ Song" : "",
            l.voice ? "Voice" : "",
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
        <h3>{l.name}</h3>
        <p className="line-clamp-3">{l.body}</p>
      </button>
      {actions}
      <dialog
        ref={dialog}
        aria-label={"Letter from " + l.name}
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
