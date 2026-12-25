export const siteName = "RVA FGC";
export const logoPath = `${import.meta.env.BASE_URL}hirezFGClogo.PNG`;

export type NavigationHref = "#top" | "#events" | "#resources" | "#community";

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
  { label: "Community", href: "#community" },
];

export interface SocialLink {
  platform: "Discord" | "Twitch" | "YouTube" | "X" | "Instagram";
  handle: string;
  href: string;
}

export const socials: SocialLink[] = [
  { platform: "Discord", handle: "Join the Discord", href: "https://discord.gg/adFKYrWEe9" },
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
  firstDay: string;
  lastDay: string;
  subscriptionUrl: string;
  googleCalendarUrl: string;
  events: ClubEvent[];
}

export interface GuideItem {
  title: string;
  description: string;
  link?: { label: string; href: string };
}

const discord = socials.find((social) => social.platform === "Discord");
if (!discord) throw new Error("The first-timer's guide requires the Discord social link.");

export const firstTimerGuide: GuideItem[] = [
  {
    title: "What to expect",
    description: "Events may have setups available. Bringing your own setup is appreciated, but it isn't required.",
  },
  {
    title: "What to bring",
    description: "Bring your controller and any adapters you need. We sometimes have extras, but they aren't guaranteed.",
  },
  {
    title: "Hygiene at events",
    description: "Things can get hot at events! Shower the night before or day of, and use deodorant or antiperspirant when you can. It doesn't replace a shower. Nobody wants the awkward conversation, but venues may ask you to leave over hygiene concerns.",
  },
  {
    title: "Find an event",
    description: "Check the events calendar for upcoming meetups and tournament details.",
    link: { label: "View events", href: "#events" },
  },
  {
    title: "Join a tournament",
    description: "If an event has a tournament link, follow it to check registration and bracket details.",
  },
  {
    title: "Respect everyone",
    description: "Talking smack and getting hyped is totally okay! Harassment and hate speech, including based on race or LGBTQ+ identity, aren't welcome in person or online. Keep social media drama out of Discord, and respect other players and their gear.",
    link: { label: "Read the FGC Code of Conduct", href: "https://fgcoc.com/" },
  },
  {
    title: "Ask the community",
    description: "Have questions or want to know whether your game will be played? Check in on Discord before you go.",
    link: { label: "Join the Discord", href: discord.href },
  },
];
