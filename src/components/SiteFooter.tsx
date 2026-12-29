import type { ReactNode } from "react";
import { socials } from "../data/site";
import type { SocialLink } from "../data/site";

// Simple SVG drawings shown beside each social link.
const socialIcons: Record<SocialLink["platform"], ReactNode> = {
  Discord: <><path d="M4 5h16v12H9l-5 3V5Z" /><circle cx="9" cy="11" r="0.8" /><circle cx="15" cy="11" r="0.8" /></>,
  Twitch: <><path d="M4 4h16v13H9l-5 3V4Z" /><path d="m10 8 5 3-5 3V8Z" /></>,
  YouTube: <><rect x="3" y="5" width="18" height="14" /><path d="m10 8 5 4-5 4V8Z" /></>,
  X: <path d="M5 5l14 14M19 5 5 19" />,
  Instagram: <><rect x="4" y="4" width="16" height="16" /><circle cx="12" cy="12" r="4" /><circle cx="17" cy="7" r="0.8" /></>,
};

export function SiteFooter() {
  // Bracketed placeholder URLs are hidden until a real link is added in data/site.ts.
  const availableSocials = socials.filter(({ href }) => href.trim() !== "" && !href.trim().startsWith("["));

  return (
    <footer className="border-t-2 border-paper">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-col items-start justify-between gap-2 px-4 py-4 sm:flex-row sm:items-center sm:px-6">
        {/* Edit the footer's visible text here. */}
        <p className="font-mono text-sm text-paper">
          Support Your Locals · Richmond, VA
        </p>
        {availableSocials.length > 0 && (
          <nav aria-label="Social links">
            <ul className="flex flex-wrap gap-x-4">
              {availableSocials.map(({ platform, href }) => (
                <li key={platform}>
                  <a
                    className="inline-flex min-h-11 items-center gap-2 font-mono text-sm text-paper hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                    href={href}
                  >
                    <svg aria-hidden="true" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeLinecap="square" strokeWidth="2" viewBox="0 0 24 24">
                      {socialIcons[platform]}
                    </svg>
                    {platform}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </footer>
  );
}
