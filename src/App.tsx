import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { Community } from "./components/Community";
import { Events } from "./components/Events";
import { Hero } from "./components/Hero";
import { Resources } from "./components/Resources";
import { SiteFooter } from "./components/SiteFooter";
import { SiteNav } from "./components/SiteNav";
import { homeLink, navigationLinks } from "./data/site";
import type { NavigationHref } from "./data/site";

const viewOrder = [homeLink.href, ...navigationLinks.map((link) => link.href)];
const views: Record<NavigationHref, ComponentType> = {
  "#top": Hero,
  "#events": Events,
  "#resources": Resources,
  "#community": Community,
};

function currentView(): NavigationHref {
  if (window.location.hash === "#socials") return "#community";
  return viewOrder.find((href) => href === window.location.hash) ?? homeLink.href;
}

function App() {
  const [view, setView] = useState(() => ({ href: currentView(), direction: 0 }));
  const mainRef = useRef<HTMLElement>(null);
  const focusMain = useRef(false);

  useEffect(() => {
    function handleNavigation() {
      const href = currentView();
      focusMain.current = mainRef.current?.contains(document.activeElement) ?? false;
      setView((previous) => {
        if (previous.href === href) return previous;
        return {
          href,
          direction: Math.sign(viewOrder.indexOf(href) - viewOrder.indexOf(previous.href)),
        };
      });
      window.scrollTo({ top: 0, behavior: "instant" });
    }

    window.addEventListener("hashchange", handleNavigation);
    return () => window.removeEventListener("hashchange", handleNavigation);
  }, []);

  useLayoutEffect(() => {
    if (focusMain.current) {
      mainRef.current?.focus({ preventScroll: true });
      focusMain.current = false;
    }
  }, [view.href]);

  const View = views[view.href];
  const viewLabel = navigationLinks.find((link) => link.href === view.href)?.label ?? "Home";
  const slideClass =
    view.direction > 0 ? "view-slide-forward" : view.direction < 0 ? "view-slide-backward" : "";

  return (
    <div className="flex min-h-screen flex-col bg-ink text-paper">
      <SiteNav activeHref={view.href} />
      <main className="flex-1 overflow-x-clip" id="top" ref={mainRef} tabIndex={-1}>
        <span aria-live="polite" className="sr-only">
          {viewLabel}
        </span>
        <div className={slideClass} key={view.href}>
          <View />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export default App;
