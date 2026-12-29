import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { About } from "./components/About";
import { Events } from "./components/Events";
import { Hero } from "./components/Hero";
import { Resources } from "./components/Resources";
import { SiteFooter } from "./components/SiteFooter";
import { SiteNav } from "./components/SiteNav";
import { homeLink, navigationLinks } from "./data/site";
import type { NavigationHref } from "./data/site";

// Each # address selects a view. Their order also determines which way the page slides.
const viewOrder = [homeLink.href, ...navigationLinks.map((link) => link.href)];
const views: Record<NavigationHref, ComponentType> = {
  "#top": Hero,
  "#events": Events,
  "#resources": Resources,
  "#about": About,
};

// Keep old Community and Socials links working by opening About Us.
function currentView(): NavigationHref {
  if (window.location.hash === "#socials" || window.location.hash === "#community") return "#about";
  return viewOrder.find((href) => href === window.location.hash) ?? homeLink.href;
}

// App is the outer frame: navigation at the top, the selected view, then the footer.
function App() {
  const [view, setView] = useState(() => ({ href: currentView(), direction: 0 }));
  const mainRef = useRef<HTMLElement>(null);
  const focusMain = useRef(false);

  // Watch the address bar so navigation, browser Back, and Forward update the view.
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

  // Keep keyboard focus usable when a visitor moves between views.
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

  // In React, className is the equivalent of HTML's class attribute.
  // Most class names here are Tailwind styling shortcuts, such as bg-ink or min-h-screen.
  // For example, mt-6 adds top spacing and md: applies a style on medium screens and up.
  // Inside the markup, comments use {/* this format */} instead of //.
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
