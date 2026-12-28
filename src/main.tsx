import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";
import { motion, MotionConfig } from "motion/react";
import { Context, useModel } from "./hooks/state";
import { Header, Logo } from "./layouts/Header";
import Home from "./pages/Home";
import Compose from "./pages/Compose";
import { Browse, Random } from "./pages/Browse";
import { Account, Dashboard } from "./pages/Account";
import "./styles/app.css";
function App() {
  const model = useModel(),
    loc = useLocation();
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
        <motion.main
          key={loc.key}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32 }}
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/random" element={<Random />} />
            <Route path="/write" element={<Compose />} />
            <Route path="/to/:username" element={<Compose />} />
            {Object.entries({
              letters: "Letters for Everyone",
              saved: "Saved letters",
              inbox: "Inbox",
            }).map(([path, mode]) => (
              <Route key={path} path={path} element={<Browse mode={mode} />} />
            ))}
            {Object.entries({
              register: "Create account",
              login: "Log in",
              "forgot-password": "Forgot password",
              profile: "Profile",
              settings: "Settings",
            }).map(([path, mode]) => (
              <Route key={path} path={path} element={<Account mode={mode} />} />
            ))}
            <Route
              path="*"
              element={<Link to="/">Page missing · Return home</Link>}
            />
          </Routes>
        </motion.main>
        <footer className="containerX row wrap justify-between">
          <Logo />
          <Link to="/dashboard">Demo dashboard</Link>
          <Link to="/write">Write a letter</Link>
          <Link to="/letters">Letter wall</Link>
          <small>© Unsaid</small>
        </footer>
      </div>
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </MotionConfig>,
);
