import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght-italic.css";
import "@fontsource-variable/bricolage-grotesque/wdth.css";
import "./styles/site.css";
import "./styles/mini.css";
import { render, type VNode } from "preact";
import { useEffect, useState } from "preact/hooks";
import { appById } from "./lib/apps/index.ts";
import { dayKey } from "./lib/hunt.ts";
import { parseRoute, type Route } from "./lib/route.ts";
import { Beetle } from "./ui/Beetle.tsx";
import { Challenge, Collection, Home, Hunt, Practice, type PageProps } from "./ui/Pages.tsx";
import { useProgress } from "./ui/store.ts";

function HuntPage(props: PageProps & { route: Extract<Route, { page: "daily" | "hunt" }> }): VNode {
  const { route } = props;
  const [accepted, setAccepted] = useState(false);
  // Midnight must not change the hunt halfway through.
  const [today] = useState(() => new Date());
  if (route.page === "daily") {
    const day = dayKey(today);
    const title = today.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    return <Hunt {...props} seed={day} title={`Daily hunt, ${title}`} day={day} beat={null} />;
  }
  if (route.beat !== null && !accepted) {
    return (
      <Challenge
        code={route.code}
        beat={route.beat}
        onStart={() => {
          setAccepted(true);
        }}
      />
    );
  }
  return <Hunt {...props} seed={route.code} title={`Hunt ${route.code}`} day={null} beat={route.beat} />;
}

function Page(props: PageProps & { route: Route }): VNode {
  const { route } = props;
  switch (route.page) {
    case "collection":
      return <Collection {...props} />;
    case "daily":
    case "hunt":
      return <HuntPage {...props} route={route} />;
    case "practice": {
      const app = appById(route.app);
      if (app) return <Practice {...props} app={app} />;
      return <Home {...props} />;
    }
    case "home":
      return <Home {...props} />;
  }
}

function Site(): VNode {
  const [hash, setHash] = useState(location.hash);
  const [progress, update] = useProgress();
  useEffect(() => {
    const change = () => {
      setHash(location.hash);
    };
    addEventListener("hashchange", change);
    return () => {
      removeEventListener("hashchange", change);
    };
  }, []);
  return (
    <>
      <header class="top">
        <a href="#/" class="logo">
          <Beetle id="hero-9" /> Find the Bug
        </a>
        <nav>
          <a href="#/collection">Collection</a>
        </nav>
      </header>
      <Page key={hash} route={parseRoute(hash)} progress={progress} update={update} />
      <footer class="foot">
        <p>
          Built by KhushKelowna with Claude Code.{" "}
          <a href="https://github.com/KhushKelowna/find-the-bug">See the code and the tests</a>
        </p>
        <p>No sign-up, no cookies, no tracking. Your progress stays in this browser.</p>
      </footer>
    </>
  );
}

const root = document.getElementById("app");
if (root) render(<Site />, root);
