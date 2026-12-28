import { Link } from "react-router-dom";
import {
  Feather,
  Link2,
  MailOpen,
  Music,
  Mic,
  Send,
  Heart,
  ChevronDown,
} from "lucide-react";
import { LetterCard } from "../components/Letters";

import { useApp } from "../hooks/state";
import compactEnvelope from "../assets/letter-620.webp";
import envelope from "../assets/letter.webp";
export default function Home() {
  const { data, wallLetters } = useApp();
  return (
    <>
      <div className="sky" />
      <section className="hero containerX">
        <div className="intro">
          <h1>
            Some feelings
            <br />
            are better left
            <br />
            <em>
              unsigned.
              <svg viewBox="0 0 300 19">
                <path d="M4 15Q135 -7 295 10Q150 0 4 18" fill="#c48291" />
              </svg>
            </em>
          </h1>
          <p>
            Send anonymous letters, dedicate songs, and share the words you've
            never had the courage to say.
          </p>
          <div className="row">
            <Link className="btn primary" to="/write">
              <Feather />
              Start Writing
            </Link>
            <Link className="btn" to={data.logged ? "/dashboard" : "/register"}>
              <Link2 />
              Create Your Link
            </Link>
          </div>
        </div>
        <Link to="/write" className="art" aria-label="Open stationery">
          <svg className="trail" viewBox="0 0 600 500">
            <path
              d="M5 318 C-10 430 660 141 560 235 C530 276 477 163 606 93"
              stroke="white"
              strokeDasharray="6 7"
              strokeWidth="2"
              fill="none"
            />
          </svg>
          <Send className="plane" />
          <img
            src={envelope}
            srcSet={compactEnvelope + " 620w, " + envelope + " 970w"}
            sizes="(max-width: 740px) min(60vw,290px), min(34vw,464px)"
            width={970}
            height={886}
            decoding="async"
            fetchPriority="high"
            alt="A lavender envelope with a heart-shaped wax seal"
          />
          {["✦", "✧", "✦", "✧", "✦", "✦"].map((s, i) => (
            <span key={i}>{s}</span>
          ))}
        </Link>
        <Link className="down" aria-label="How it works" to="/#how">
          <ChevronDown />
        </Link>
      </section>
      <section className="containerX center" id="how">
        <div className="ornament">
          <Heart />
        </div>
        <h2>How It Works</h2>
        <div className="cards">
          {[Feather, Music, Send].map((Icon, i) => (
            <div key={i} className="step">
              <Icon />
              <h3>
                {
                  [
                    "Write your letter",
                    "Add a personal touch",
                    "Send anonymously",
                  ][i]
                }
              </h3>
              <p>
                {
                  [
                    "Put your feelings into words, with a nickname or without one.",
                    "Attach a song or record a voice note if you like.",
                    "Keep your name off the page and let the words speak for you.",
                  ][i]
                }
              </p>
            </div>
          ))}
        </div>
      </section>
      <div className="containerX cards">
        {[MailOpen, Music, Mic].map((Icon, i) => (
          <Link
            key={i}
            className={"card feature p" + (i + 1)}
            to={["/write", "/write?song", "/write#voice"][i]}
          >
            <Icon />
            <h3>
              {["Anonymous Letters", "Song Dedications", "Voice Messages"][i]}
            </h3>
            <p>
              {
                [
                  "Write something only they’ll understand.",
                  "Find a track that says it for you.",
                  "Let them hear it in your own voice.",
                ][i]
              }
            </p>
            <b>{["Start writing", "Choose a song", "Record a note"][i]} →</b>
          </Link>
        ))}
      </div>
      <section className="containerX center">
        <h2>Letters for Everyone</h2>
        <div className="cards text-left">
          {wallLetters.slice(0, 3).map((item) => (
            <LetterCard item={item} key={item.id} />
          ))}
        </div>
        <Link className="btn" to="/letters">
          Explore all letters
        </Link>
      </section>
      <section className="cta center">
        <MailOpen aria-hidden className="floating" />
        <h2>A Letter for a Stranger</h2>
        <p>Somewhere, someone might need your words today.</p>
        <Link className="btn primary" to="/random">
          Discover a letter
        </Link>
        <MailOpen aria-hidden className="floating" />
      </section>
    </>
  );
}
