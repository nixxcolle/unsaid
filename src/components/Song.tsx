import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play, Music } from "lucide-react";
import { useApp } from "../hooks/state";
import type { Track } from "../data/letters";

// Chosen audio stays in this tab. Only the track metadata goes into a letter.
const sources = new Map<string, string>();
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function notify() {
  listeners.forEach((listener) => listener());
}
let playing: HTMLAudioElement | undefined;

export function Song({ song }: { song: Track }) {
  const { data } = useApp();
  const key = JSON.stringify([
    data.logged ? data.id : null,
    song.id ?? song.title,
    song.artist,
  ]);
  const source = useSyncExternalStore(subscribe, () => sources.get(key));
  const picker = useRef<HTMLInputElement>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [active, setActive] = useState(false),
    [error, setError] = useState("");
  useEffect(
    () => () => {
      const player = audio.current;
      if (player) {
        player.onpause = null;
        player.onplaying = null;
        player.pause();
        if (playing === player) playing = undefined;
      }
      audio.current = null;
    },
    [key],
  );
  async function play(url: string) {
    setError("");
    let player = audio.current;
    if (!player || player.src !== url) {
      player = new Audio(url);
      audio.current = player;
      player.onplaying = () => setActive(true);
      player.onpause = () => setActive(false);
    }
    if (!player.paused) {
      player.pause();
      return;
    }
    playing?.pause();
    playing = player;
    try {
      await player.play();
    } catch {
      if (audio.current === player && player.error) {
        URL.revokeObjectURL(url);
        sources.delete(key);
        notify();
        setError("Choose a supported audio file.");
      } else if (audio.current === player && playing === player)
        setError("Tap Play to try again.");
    }
  }
  const label = active
    ? "Pause"
    : source
      ? "Play"
      : "Choose local audio to play";
  return (
    <span className="row track">
      <span className="cover">
        <Music />
      </span>
      <span className="trackInfo">
        {song.title}
        <small>{song.artist}</small>
        {error && <small role="alert">{error}</small>}
      </span>
      <input
        type="file"
        accept="audio/*"
        ref={picker}
        hidden
        className="localSongFile"
        aria-label={"Local audio for " + song.title}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          e.target.value = "";
          const previous = sources.get(key);
          if (previous) URL.revokeObjectURL(previous);
          const url = URL.createObjectURL(file);
          sources.set(key, url);
          notify();
          void play(url);
        }}
      />
      <button
        type="button"
        className="listen"
        title={label}
        aria-label={label + " " + song.title}
        onClick={() => (source ? void play(source) : picker.current?.click())}
      >
        {active ? <Pause /> : <Play />}
      </button>
    </span>
  );
}
