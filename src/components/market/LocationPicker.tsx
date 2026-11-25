import { Suspense, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MapPin, ChevronDown, X } from "lucide-react";
import { LocationFields, emptyLoc, locationLabel } from "@/components/market/ui";
import { taxonomyQuery } from "@/lib/market/hooks";
import { useSavedLocation } from "@/lib/market/saved-location";
import { useLanguage } from "@/components/home/LanguageProvider";
import { cn } from "@/lib/utils";

export function useLocationText() {
  const { t } = useLanguage();
  const [loc] = useSavedLocation();
  const { data } = useSuspenseQuery(taxonomyQuery);
  return locationLabel(data.locations, loc) || data.locations.find((l) => l.id === loc.country)?.name || t("loc.all");
}

/** Header button + panel to choose the remembered location once. */
export function LocationPicker(props: { light?: boolean; className?: string }) {
  return <Suspense fallback={null}><PickerInner {...props} /></Suspense>;
}

function PickerInner({ light, className }: { light?: boolean; className?: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const text = useLocationText();
  return (
    <div className={className}>
      <button type="button" onClick={() => setOpen(true)} aria-label={t("loc.title")} title={text}
        className={cn("flex max-w-[8rem] shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-xs font-semibold xl:max-w-[10.5rem]", light ? "border-forest-foreground/30 text-forest-foreground" : "border-border text-foreground")}>
        <MapPin className="h-3.5 w-3.5 shrink-0 text-leaf" /><span className="truncate">{text}</span><ChevronDown className="h-3 w-3 shrink-0" />
      </button>
      {open && <LocationDialog onClose={() => setOpen(false)} />}
    </div>
  );
}

export function LocationDialog({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();
  const [loc, setLoc] = useSavedLocation();
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-forest/60 p-4 pt-20" onClick={onClose}>
      <div role="dialog" aria-label={t("loc.title")} className="w-full max-w-2xl rounded-2xl bg-background p-4 shadow-soft" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><MapPin className="h-5 w-5 text-primary" />{t("loc.title")}</h2>
          <button type="button" aria-label="Close" onClick={onClose}><X className="h-5 w-5" /></button>
        </div>
        <LocationFields value={loc} onChange={setLoc} />
        <div className="mt-3 flex justify-end gap-2">
          <button type="button" onClick={() => setLoc(emptyLoc)} className="rounded-xl border border-border px-4 py-2 text-sm font-semibold">{t("loc.all")}</button>
          <button type="button" onClick={onClose} className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">{t("loc.done")}</button>
        </div>
      </div>
    </div>
  );
}

/** Compact "📍 place · Change" line used inside search forms. */
export function LocationSummary({ townLabel }: { townLabel?: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const text = useLocationText();
  void townLabel;
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm">
      <MapPin className="h-4 w-4 shrink-0 text-primary" />
      <span className="min-w-0 flex-1 truncate font-medium" title={text}>{text}</span>
      <button type="button" onClick={() => setOpen(true)} className="shrink-0 text-sm font-semibold text-primary hover:underline">{t("loc.change")}</button>
      {open && <LocationDialog onClose={() => setOpen(false)} />}
    </div>
  );
}
