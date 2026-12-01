import { Apple, ArrowUpRight, Play } from "lucide-react";

export const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?hl=en_US&id=com.vedyahvasttech.kvt";
export const APP_STORE_URL = "https://apps.apple.com/in/app/kisan-vault/id6755686706";

export function AppDownloadButtons({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "flex flex-col gap-3 sm:flex-row" : "flex flex-col gap-3 sm:flex-row sm:gap-4"}>
      <a
        href={GOOGLE_PLAY_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Download Kisan Vault on Google Play"
        className="group inline-flex min-w-52 items-center justify-center gap-3 rounded-2xl bg-foreground px-5 py-3 text-background shadow-lift transition-transform hover:-translate-y-0.5"
      >
        <Play className="h-7 w-7 fill-current" aria-hidden="true" />
        <span className="text-left leading-none">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] opacity-75">Get it on</span>
          <span className="mt-1.5 block font-display text-xl font-semibold">Google Play</span>
        </span>
        <ArrowUpRight className="ml-1 h-4 w-4 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
      </a>
      <a
        href={APP_STORE_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Download Kisan Vault on the App Store"
        className="group inline-flex min-w-52 items-center justify-center gap-3 rounded-2xl bg-foreground px-5 py-3 text-background shadow-lift transition-transform hover:-translate-y-0.5"
      >
        <Apple className="h-8 w-8" aria-hidden="true" />
        <span className="text-left leading-none">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] opacity-75">Download on the</span>
          <span className="mt-1.5 block font-display text-xl font-semibold">App Store</span>
        </span>
        <ArrowUpRight className="ml-1 h-4 w-4 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
      </a>
    </div>
  );
}
