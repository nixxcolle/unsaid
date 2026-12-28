import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Copy, Share2, Feather, Settings, Bookmark, Inbox } from "lucide-react";
import { letters } from "../data/letters";
import { LetterCard } from "../components/Letters";
import { useApp } from "../hooks/state";
export function Dashboard() {
  const { data: d } = useApp(),
    [msg, say] = useState("");
  const url = location.origin + "/to/" + d.username,
    list = letters.slice(0, 4).filter((l) => !d.deleted.includes(l.id));
  async function copy(share = false) {
    try {
      if (share && navigator.share)
        await navigator.share({ url, title: "Write to me on Unsaid" });
      else {
        await navigator.clipboard.writeText(url);
        say(share ? "Link copied for sharing" : "Copied!");
      }
    } catch {
      say("Select the link above to copy it manually.");
    }
  }
  return (
    <div className="stack">
      <h1>Welcome, {d.name.split(" ")[0]}</h1>
      <section className="panel text-center stack">
        {d.photo ? (
          <img className="avatar" src={d.photo} />
        ) : (
          <div className="avatar">{d.name[0]}</div>
        )}
        <h3>
          {d.name} · @{d.username}
        </h3>
        <p>{d.bio}</p>
        <Link className="underline" to={"/to/" + d.username}>
          {url}
        </Link>
        <div className="row wrap justify-center">
          <button className="btn" onClick={() => copy()}>
            <Copy />
            Copy link
          </button>
          <button className="btn" onClick={() => copy(true)}>
            <Share2 />
            Share
          </button>
        </div>
        <small role="status">{msg}</small>
      </section>
      <div className="row wrap">
        <Link className="btn primary" to="/write">
          <Feather />
          Write
        </Link>
        <Link className="btn" to="/inbox">
          <Inbox />
          Inbox · {list.filter((l) => !d.read.includes(l.id)).length} unread
        </Link>
        <Link className="btn" to="/saved">
          <Bookmark />
          Saved ({d.saved.length})
        </Link>
        <Link className="btn" to="/settings">
          <Settings />
          Settings
        </Link>
      </div>
      <h2>Recent letters</h2>
      <div className="cards">
        {list.slice(0, 3).map((l) => (
          <LetterCard key={l.id} item={l} inbox />
        ))}
      </div>
    </div>
  );
}
export function Account({ mode }: { mode: string }) {
  const { data: d, update } = useApp(),
    go = useNavigate(),
    [msg, say] = useState(""),
    [photo, set] = useState(d.photo);
  const edit = mode === "Profile",
    login = mode === "Log in",
    forgot = mode === "Forgot password",
    settings = mode === "Settings";
  return (
    <section className="panel narrow stack">
      <h1>{mode}</h1>
      {settings ? (
        <>
          <Link className="btn" to="/profile">
            Edit profile
          </Link>
          {(["dark", "alerts", "private"] as const).map((k, i) => (
            <label key={k} className="row justify-between">
              {
                [
                  "Dark mode",
                  "New letter notifications (demo)",
                  "Hide photo, name and bio on my link",
                ][i]
              }
              <input
                type="checkbox"
                checked={d[k]}
                onChange={() => update({ [k]: !d[k] })}
              />
            </label>
          ))}
          <Link to="/dashboard">Back to dashboard</Link>
          <button
            onClick={() => {
              update({ logged: false });
              go("/");
            }}
          >
            Log out
          </button>
        </>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            if (forgot) return say("Reset simulated. No email was sent.");
            if (edit || !login)
              update({
                name: String(f.get("name")).trim(),
                username: String(f.get("username")),
                photo,
                bio: edit ? String(f.get("bio")) : d.bio,
                logged: true,
              });
            else update({ logged: true });
            go("/dashboard");
          }}
        >
          {edit && (
            <>
              {photo && <img className="avatar" src={photo} />}
              <label>
                Profile picture
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 1500000)
                      return say("Choose an image under 1.5 MB.");
                    say("");
                    const r = new FileReader();
                    r.onload = () => set(String(r.result));
                    r.readAsDataURL(file);
                  }}
                />
              </label>
              <label>
                Bio
                <textarea name="bio" defaultValue={d.bio} />
              </label>
            </>
          )}
          {!login && !forgot && (
            <>
              <label>
                Name
                <input
                  name="name"
                  required
                  pattern=".*\S.*"
                  maxLength={40}
                  defaultValue={edit ? d.name : ""}
                />
              </label>
              <label>
                Username
                <input
                  name="username"
                  required
                  pattern="[a-zA-Z0-9_]+"
                  maxLength={24}
                  defaultValue={edit ? d.username : ""}
                />
              </label>
            </>
          )}
          {!edit && (
            <>
              <small>
                Demo only. Use sample details. No credentials are stored.
              </small>
              <label>
                Email
                <input type="email" required placeholder="you@example.com" />
              </label>
              {!forgot && (
                <label>
                  Password
                  <input type="password" required autoComplete="off" />
                </label>
              )}
            </>
          )}
          <button className="btn primary">
            {edit ? "Save profile" : forgot ? "Send reset link" : mode}
          </button>
          {login && <Link to="/forgot-password">Forgot password?</Link>}
          <Link to={edit ? "/settings" : login ? "/register" : "/login"}>
            {edit ? "Settings" : login ? "Create an account" : "Log in"}
          </Link>
        </form>
      )}
      <p role="status">{msg}</p>
    </section>
  );
}
