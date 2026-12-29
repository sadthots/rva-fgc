// Shared site content and links. The guide descriptions below are a good place to edit copy.
// The logo lives in public/; BASE_URL keeps its path working on GitHub Pages.
export const siteName = "RVA FGC";
export const logoPath = `${import.meta.env.BASE_URL}hirezFGClogo.PNG`;

// TypeScript types describe the allowed shape of data; they are not displayed on the site.
export type NavigationHref = "#top" | "#events" | "#resources" | "#about";

export interface NavigationLink {
  label: string;
  href: NavigationHref;
}

export const homeLink: NavigationLink = {
  label: siteName,
  href: "#top",
};

// These labels appear in the top navigation. Their # links match the views in App.tsx.
// The home page also looks for the exact label "Events", so don't rename it on its own.
export const navigationLinks: NavigationLink[] = [
  { label: "Events", href: "#events" },
  { label: "Resources", href: "#resources" },
  { label: "About Us", href: "#about" },
];

// Friends and their websites, shown on the About Us page.
export const friends = [
  { name: "The Veil Brewing", href: "https://www.theveilbrewing.com/" },
  { name: "The Answer", href: "https://www.theanswerbrewpub.com/" },
  { name: "Toy Lair", href: "https://toylairrva.com/" },
  { name: "Dawnstar Games", href: "https://www.dawnstarvideogames.com/" },
];

export interface SocialLink {
  platform: "Discord" | "Twitch" | "YouTube" | "X" | "Instagram";
  handle: string;
  href: string;
}

// Replace a bracketed handle and URL when a social account is ready.
// The footer hides blank URLs and bracketed placeholders; use a complete URL here.
export const socials: SocialLink[] = [
  { platform: "Discord", handle: "Join the Discord", href: "https://discord.gg/adFKYrWEe9" },
  { platform: "Twitch", handle: "[TWITCH_HANDLE]", href: "[TWITCH_URL]" },
  { platform: "YouTube", handle: "[YOUTUBE_HANDLE]", href: "[YOUTUBE_URL]" },
  { platform: "X", handle: "[X_HANDLE]", href: "[X_URL]" },
  { platform: "Instagram", handle: "[INSTAGRAM_HANDLE]", href: "[INSTAGRAM_URL]" },
];

// Calendar data is generated from Google Calendar. Edit events there, not in this file.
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

// Each guide item has a title, description, and optional link.
export interface GuideItem {
  title: string;
  description: string;
  link?: { label: string; href: string };
}

const discord = socials.find((social) => social.platform === "Discord");
if (!discord) throw new Error("The first-timer's guide requires the Discord social link.");

// Edit the first-timer's guide copy here. Keep the quotes and commas around each item.
export const firstTimerGuide: GuideItem[] = [
  {
    title: "What to expect/bring",
    description: "Events should have a couple setups available. Bringing your own setup is always appreciated, but it isn't required. You should bring your controller and any adapters you need. We sometimes have extras, but they aren't guaranteed. If you're heading to a tournament make sure to check the event details for any specific requirements on top of that.",
  },
  {
    title: "Hygiene at events",
    description: "Things can get hot at events! Shower the night before or day of, and use deodorant or antiperspirant when you can. It doesn't replace a shower. Nobody wants the awkward conversation, but venues may ask you to leave over hygiene concerns.",
  },
  {
    title: "Respect everyone",
    description: "We all love to play and compete, but respect is key. Harassment and hate speech, including based on race or LGBTQ+ identity, aren't welcome in person or online. Keep social media drama out of Discord, and respect other players and their gear.",
    link: { label: "FGC Code of Conduct", href: "https://fgcoc.com/" },
  },
  {
    title: "Ask the community",
    description: "Have questions about specifics not addressed in the guide or on the event sign up? Do you want to know whether your game will be played? Where's a good place to eat near the venue? Pop by the Discord before you go.",
    link: { label: "Discord", href: discord.href },
  },
];
