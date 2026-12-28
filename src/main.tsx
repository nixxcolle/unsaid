import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Navigate,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";
import { lazy, Suspense } from "react";
import { Context, useModel } from "./hooks/state";
import { Header, Logo } from "./layouts/Header";
import Home from "./pages/Home";
import "./styles/app.css";
import "./styles/letters.css";
const Compose = lazy(() => import("./pages/Compose"));
const Browse = lazy(() =>
  import("./pages/Browse").then((m) => ({ default: m.Browse })),
);
const Random = lazy(() =>
  import("./pages/Browse").then((m) => ({ default: m.Random })),
);
const Account = lazy(() =>
  import("./pages/Account").then((m) => ({ default: m.Account })),
);
const Dashboard = lazy(() =>
  import("./pages/Account").then((m) => ({ default: m.Dashboard })),
);
function App() {
  const model = useModel(),
    loc = useLocation();
  const guarded = ![
    "",
    "/login",
    "/register",
    "/forgot-password",
    "/letters",
    "/random",
  ].includes(loc.pathname.toLowerCase().replace(/\/+$/, ""));
  return (
    <Context.Provider value={model}>
      <div
        className={
          "app " +
          (model.data.dark ? "dark " : "") +
          (loc.pathname === "/" ? "home" : "inner")
        }
      >
        <Header />
        <main
          key={loc.key + (model.data.logged ? model.data.id : "guest")}
          style={
            loc.key === "default"
              ? undefined
              : { animation: "route-in .24s ease-out" }
          }
        >
          <Suspense
            fallback={
              <div className="loader" role="status">
                Unsaid…
              </div>
            }
          >
            {guarded && !model.data.logged ? (
              <Navigate
                replace
                to="/login"
                state={{ from: loc.pathname + loc.search + loc.hash }}
              />
            ) : (
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/random" element={<Random />} />
                <Route path="/write" element={<Compose />} />
                <Route path="/to/:username" element={<Compose />} />
                {Object.entries({
                  letters: "Letters for Everyone",
                  saved: "Saved Letters",
                  inbox: "Inbox",
                }).map(([path, mode]) => (
                  <Route
                    key={path}
                    path={path}
                    element={<Browse mode={mode} />}
                  />
                ))}
                {Object.entries({
                  register: "Create account",
                  login: "Log in",
                  "forgot-password": "Forgot password",
                  profile: "Profile",
                  settings: "Settings",
                }).map(([path, mode]) => (
                  <Route
                    key={path}
                    path={path}
                    element={<Account mode={mode} />}
                  />
                ))}
                <Route
                  path="*"
                  element={<Link to="/">Page missing · Return home</Link>}
                />
              </Routes>
            )}
          </Suspense>
        </main>
        <footer className="containerX row wrap justify-between">
          <Logo />
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/write">Write a letter</Link>
          <Link to="/letters">Letter wall</Link>
          <small>© Unsaid</small>
        </footer>
      </div>
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
  </BrowserRouter>,
);
