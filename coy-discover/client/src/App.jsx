import { useState } from "react";
import TabBar from "./components/TabBar.jsx";
import Discover from "./components/Discover.jsx";

export default function App() {
  const [tab, setTab] = useState("discover");

  return (
    <div className="shell">
      <main className="screen">
        {/* Placeholder: Coy's existing experience lives here. Intentionally blank. */}
        {tab === "home" && <div className="home-blank" aria-label="Home" />}
        {tab === "discover" && <Discover />}
      </main>
      <TabBar tab={tab} onChange={setTab} />
    </div>
  );
}
