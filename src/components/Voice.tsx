import { useEffect, useRef, useState } from "react";
import { Mic, Square, Trash2 } from "lucide-react";
export function Voice({
  url,
  set,
  busy,
}: {
  busy: (value: boolean) => void;
  url?: string;
  set: (v?: string) => void;
}) {
  const rec = useRef<MediaRecorder | null>(null),
    alive = useRef(true),
    [status, state] = useState(""),
    [time, tick] = useState(0);
  useEffect(
    () => () => {
      alive.current = false;
      rec.current?.stream.getTracks().forEach((t) => t.stop());
    },
    [],
  );
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  const active = status === "Recording";
  useEffect(
    () => busy(active || status.startsWith("Requesting")),
    [status, busy, active],
  );
  useEffect(() => {
    if (active) {
      const timer = setInterval(() => tick((t) => t + 1), 1000);
      return () => clearInterval(timer);
    }
  }, [active]);
  async function start() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
      return state(
        "Recording needs a supported browser on HTTPS or localhost.",
      );
    state("Requesting microphone…");
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const release = () => stream?.getTracks().forEach((t) => t.stop());
      if (!alive.current) return release();
      const r = new MediaRecorder(stream),
        chunks: Blob[] = [];
      rec.current = r;
      r.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      r.onerror = () => {
        r.onstop = null;
        release();
        state("Recording failed. Please try again.");
      };
      r.onstop = () => {
        release();
        if (alive.current) {
          state(chunks.length ? "" : "No sound captured. Try again.");
          if (chunks.length)
            set(URL.createObjectURL(new Blob(chunks, { type: r.mimeType })));
        }
      };
      r.start();
      tick(0);
      state("Recording");
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      state("Microphone unavailable. Check site permissions and try again.");
    }
  }
  return (
    <div className="space-y-3">
      {url ? (
        <div className="row">
          <audio controls src={url} />
          <button
            type="button"
            aria-label="Delete recording"
            onClick={() => set()}
          >
            <Trash2 />
          </button>
        </div>
      ) : (
        <>
          <button
            className="btn"
            type="button"
            disabled={status.startsWith("Requesting")}
            onClick={() => (active ? rec.current?.stop() : start())}
          >
            {active ? (
              <>
                <Square />
                Stop {Math.floor(time / 60)}:
                {String(time % 60).padStart(2, "0")}
              </>
            ) : (
              <>
                <Mic />
                Record voice
              </>
            )}
          </button>
          {active ? (
            <div className="wave">
              {Array.from({ length: 34 }, (_, i) => (
                <i key={i} style={{ animationDelay: -i * 0.37 + "s" }} />
              ))}
            </div>
          ) : (
            <small role="status">{status}</small>
          )}
        </>
      )}
    </div>
  );
}
