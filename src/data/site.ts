export const siteName = "RVA FGC";
export const logoPath = `${import.meta.env.BASE_URL}hirezFGClogo.PNG`;

export type NavigationHref = "#top" | "#events" | "#resources" | "#socials";

export interface NavigationLink {
  label: string;
  href: NavigationHref;
}

export const homeLink: NavigationLink = {
  label: siteName,
  href: "#top",
};

export const navigationLinks: NavigationLink[] = [
  { label: "Events", href: "#events" },
  { label: "Resources", href: "#resources" },
  { label: "Socials", href: "#socials" },
];

export interface SocialLink {
  platform: "Discord" | "Twitch" | "YouTube" | "X" | "Instagram";
  handle: string;
  href: string;
}

export const socials: SocialLink[] = [
  { platform: "Discord", handle: "[DISCORD_HANDLE]", href: "[DISCORD_URL]" },
  { platform: "Twitch", handle: "[TWITCH_HANDLE]", href: "[TWITCH_URL]" },
  { platform: "YouTube", handle: "[YOUTUBE_HANDLE]", href: "[YOUTUBE_URL]" },
  { platform: "X", handle: "[X_HANDLE]", href: "[X_URL]" },
  { platform: "Instagram", handle: "[INSTAGRAM_HANDLE]", href: "[INSTAGRAM_URL]" },
];

export interface ClubEvent {
  id: string;
  name: string;
  date: string;
  start: string | null;
  venue: string;
  links: { label: string; href: string }[];
}

export interface CalendarData {
  updatedAt: string;
  events: ClubEvent[];
}

export const resourceCategories = ["Fundamentals", "Game Guides", "Gear"] as const;

export interface Resource {
  category: (typeof resourceCategories)[number];
  title: string;
  description: string;
  href: string;
}

export const resources: Resource[] = [
  {
    category: "Fundamentals",
    title: "[FUNDAMENTALS_GUIDE_TITLE]",
    description: "[FUNDAMENTALS_GUIDE_DESCRIPTION]",
    href: "[FUNDAMENTALS_GUIDE_URL]",
  },
  {
    category: "Game Guides",
    title: "[GAME_GUIDE_TITLE]",
    description: "[GAME_GUIDE_DESCRIPTION]",
    href: "[GAME_GUIDE_URL]",
  },
  {
    category: "Gear",
    title: "[GEAR_GUIDE_TITLE]",
    description: "[GEAR_GUIDE_DESCRIPTION]",
    href: "[GEAR_GUIDE_URL]",
  },
];
