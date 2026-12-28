import { useState, useRef, useEffect } from "react";
import { Music, Search, X, Play } from "lucide-react";
import { Song } from "./Letters";
import type { Track } from "../data/letters";
type Result = {
  trackId: number;
  artistName: string;
  trackName: string;
  artworkUrl100?: string;
  trackViewUrl: string;
};

async function searchSongs(
  term: string,
  signal: AbortSignal,
): Promise<Track[]> {
  const params = new URLSearchParams({ term, entity: "song", limit: "25" });
  const response = await fetch("https://itunes.apple.com/search?" + params, {
    signal,
    referrerPolicy: "no-referrer",
    credentials: "omit",
  });
  if (!response.ok) throw Error();
  const { results }: { results: Result[] } = await response.json();
  return results
    .filter((t) => t.trackName && t.artistName && t.trackViewUrl)
    .map((t) => ({
      title: t.trackName,
      artist: t.artistName,
      art: t.artworkUrl100,
      link: t.trackViewUrl,
    }));
}
export function SongPicker({
  song,
  choose,
  initial,
}: {
  song?: Track;
  choose: (value?: Track) => void;
  initial: boolean;
}) {
  const [open, show] = useState(initial),
    [manual, mode] = useState(false),
    [query, type] = useState(""),
    [artist, by] = useState(""),
    [results, list] = useState<Track[]>([]),
    [status, say] = useState("");
  const [focus, inspect] = useState<Track>();
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  function reset() {
    request.current?.abort();
    inspect(undefined);
    list([]);
    say("");
  }
  function attach(track: Track) {
    reset();
    choose(track);
    show(false);
    type("");
    by("");
    mode(false);
  }
  async function search() {
    if (!query.trim()) return;
    reset();
    const controller = new AbortController();
    request.current = controller;
    say("Searching…");
    const timer = setTimeout(() => controller.abort("timeout"), 12000);
    try {
      const tracks = await searchSongs(query.trim(), controller.signal);
      if (!controller.signal.aborted) {
        list(tracks);
        inspect(tracks[0]);
        say(
          tracks.length
            ? ""
            : "No matches. Try another search or enter the song manually.",
        );
      }
    } catch {
      if (!controller.signal.aborted || controller.signal.reason === "timeout")
        say("Search unavailable. Try again or add the song manually.");
    } finally {
      clearTimeout(timer);
    }
  }
  if (song)
    return (
      <div className="songBox row">
        <Song song={song} />
        <button type="button" aria-label="Remove song" onClick={() => choose()}>
          <X />
        </button>
      </div>
    );
  if (!open)
    return (
      <button type="button" className="btn" onClick={() => show(true)}>
        <Music />
        Dedicate a song
      </button>
    );
  return (
    <div className="songBox">
      <div className="row justify-between">
        <strong>{manual ? "Add song manually" : "Find a song"}</strong>
        <button
          aria-label="Close songs"
          type="button"
          onClick={() => {
            reset();
            show(false);
          }}
        >
          <X />
        </button>
      </div>
      <div className="row">
        <input
          type="search"
          autoFocus
          aria-label={manual ? "Song title" : "Song title or artist"}
          placeholder={manual ? "Song title" : "Song title or artist"}
          value={query}
          onChange={(e) => {
            reset();
            type(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (!manual) search();
            }
          }}
        />
        {!manual && (
          <button
            type="button"
            className="btn"
            aria-label="Search songs"
            disabled={!query.trim()}
            onClick={search}
          >
            <Search />
          </button>
        )}
      </div>
      {manual ? (
        <>
          <input
            className="mt-2"
            value={artist}
            aria-label="Artist"
            placeholder="Artist"
            onChange={(e) => by(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.preventDefault();
            }}
          />
          <button
            className="btn mt-3"
            type="button"
            disabled={!artist.trim() || !query.trim()}
            onClick={() =>
              attach({ title: query.trim(), artist: artist.trim() })
            }
          >
            Attach song
          </button>
        </>
      ) : (
        <>
          <small role="status">
            {status ||
              "Search powered by iTunes. Preview opens the track on Apple Music."}
          </small>
          {focus && (
            <aside className="albumPreview row">
              {focus.art && (
                <img
                  width="78"
                  height="78"
                  className="rounded-xl"
                  alt={"Album artwork for " + focus.title}
                  src={focus.art}
                  referrerPolicy="no-referrer"
                />
              )}
              <div>
                <strong>{focus.title}</strong>
                <small>{focus.artist}</small>
                <a href={focus.link} target="_blank" rel="noreferrer">
                  <img
                    width="100"
                    alt="Get it on iTunes"
                    referrerPolicy="no-referrer"
                    src="https://tools.applemediaservices.com/api/badges/get-it-on-itunes/badge/en-us?size=250x83"
                  />
                </a>
              </div>
            </aside>
          )}
          <div className="matches">
            {results.map((track, i) => (
              <div
                className="row"
                key={track.link || i}
                onFocus={() => inspect(track)}
                onMouseEnter={() => inspect(track)}
              >
                <button
                  className="trackDetails"
                  type="button"
                  aria-label={"Show artwork for " + track.title}
                  onClick={() => inspect(track)}
                >
                  <span>
                    {track.title}
                    <small>{track.artist}</small>
                  </span>
                </button>
                <a
                  aria-label={"Preview " + track.title + " on Apple Music"}
                  target="_blank"
                  href={track.link}
                  rel="noreferrer"
                  className="listen"
                  title="Preview on Apple Music"
                >
                  <Play />
                </a>
                <button
                  type="button"
                  onClick={() => attach(track)}
                  aria-label={"Select " + track.title + " by " + track.artist}
                >
                  Select
                </button>
              </div>
            ))}
          </div>
        </>
      )}
      <button
        type="button"
        className="underline text-sm"
        onClick={() => {
          reset();
          mode(!manual);
        }}
      >
        {manual ? "Search instead" : "Add song manually"}
      </button>
    </div>
  );
}
