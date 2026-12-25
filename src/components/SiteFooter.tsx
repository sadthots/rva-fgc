import { siteName } from "../data/site";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-paper">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center px-4 sm:px-6">
        <p className="font-mono text-sm text-paper">
          {siteName} · Richmond, VA
        </p>
      </div>
    </footer>
  );
}
