import { Suspense, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { MapPin, ChevronDown, X, Globe, Building2, Home, Loader2 } from "lucide-react";
import { SelectField, emptyLoc, locationLabel } from "@/components/market/ui";
import { Button } from "@/components/ui/button";
import { taxonomyQuery } from "@/lib/market/hooks";
import { useSavedLocation } from "@/lib/market/saved-location";
import { activeSearchQuery } from "@/lib/kisan-api/search-hooks";
import { activeFacetIds, locationTarget, numericLocationId, resolveSearchLocation, type SearchMode } from "@/lib/kisan-api/active-filters";
import { useLanguage } from "@/components/home/LanguageProvider";
import { cn } from "@/lib/utils";

type SearchContext = { mode?: SearchMode; category?: number; subcategory?: number };

export function useLocationText() {
  const { t } = useLanguage();
  const [loc] = useSavedLocation();
  const { data } = useSuspenseQuery(taxonomyQuery);
  const active = useQuery(activeSearchQuery);
  const locations = [...(active.data?.locations ?? []), ...data.locations];
  return locationLabel(locations, loc) || locations.find((l) => l.id === loc.country)?.name || t("loc.all");
}

export function LocationPicker(props: { light?: boolean; className?: string }) {
  return <Suspense fallback={null}><PickerInner {...props} /></Suspense>;
}

function PickerInner({ light, className }: { light?: boolean; className?: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const text = useLocationText();
  return <div className={className}>
    <Button type="button" variant="outline" onClick={() => setOpen(true)} aria-label={t("loc.title")} title={text}
      className={cn("h-auto max-w-[8rem] shrink-0 gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold xl:max-w-[10.5rem]", light ? "border-forest-foreground/30 bg-transparent text-forest-foreground" : "border-border text-foreground")}>
      <MapPin className="h-3.5 w-3.5 shrink-0 text-leaf" /><span className="truncate">{text}</span><ChevronDown className="h-3 w-3 shrink-0" />
    </Button>
    {open && <LocationDialog onClose={() => setOpen(false)} />}
  </div>;
}

export function LocationDialog({ onClose, mode = "Both", category = 0, subcategory = 0 }: { onClose: () => void } & SearchContext) {
  const { t } = useLanguage();
  const [loc, setLoc] = useSavedLocation();
  const [draft, setDraft] = useState(loc);
  const { data: legacy } = useSuspenseQuery(taxonomyQuery);
  const active = useQuery(activeSearchQuery);
  const value = active.data ? resolveSearchLocation(draft, legacy.locations, active.data.locations) : emptyLoc;
  const target = { ...locationTarget(value), category, subcategory };
  const choices = (level: "country" | "state" | "district" | "town" | "village", parent: string | null) => {
    if (!active.data) return [];
    const allowed = activeFacetIds(active.data, level, mode, target);
    return active.data.locations.filter((l) => l.level === level && l.parent_id === parent && allowed.has(numericLocationId(l.id)))
      .map((l) => ({ value: l.id, label: l.name }));
  };
  if (typeof document === "undefined") return null;
  return createPortal(<div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-forest/60 p-4 pt-20" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-label={t("loc.title")} className="w-full max-w-2xl rounded-2xl bg-background p-4 shadow-soft" onClick={(e) => e.stopPropagation()}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><MapPin className="h-5 w-5 text-primary" />{t("loc.title")}</h2>
        <Button type="button" variant="ghost" size="icon" aria-label="Close" onClick={onClose}><X className="h-5 w-5" /></Button>
      </div>
      {active.isPending ? <div role="status" className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
        : active.isError ? <div role="alert" className="flex items-center justify-between gap-2 text-sm text-destructive"><span>Could not load active locations.</span><Button variant="outline" onClick={() => active.refetch()}>Retry</Button></div>
        : <div className="grid min-w-0 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <SelectField icon={Globe} label={t("search.country")} value={value.country} onChange={(country) => setDraft({ ...emptyLoc, country })} options={choices("country", null)} placeholder={t("search.anyCountry")} />
          <SelectField icon={MapPin} label={t("search.state")} value={value.state} onChange={(state) => setDraft({ ...emptyLoc, country: value.country, state })} options={choices("state", value.country)} placeholder={t("search.allStates")} disabled={!value.country} />
          <SelectField icon={MapPin} label={t("search.district")} value={value.district} onChange={(district) => setDraft({ ...value, district, town: "", village: "" })} options={choices("district", value.state)} placeholder={t("search.allDistricts")} disabled={!value.state} />
          <SelectField icon={Building2} label={t("search.town")} value={value.town} onChange={(town) => setDraft({ ...value, town, village: "" })} options={choices("town", value.district)} placeholder={t("search.allTowns")} disabled={!value.district} />
          <SelectField icon={Home} label={t("search.village")} value={value.village} onChange={(village) => setDraft({ ...value, village })} options={choices("village", value.town)} placeholder={t("search.allVillages")} disabled={!value.town} />
        </div>}
      <div className="mt-3 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => { setDraft(emptyLoc); setLoc(emptyLoc); }}>{t("loc.all")}</Button>
        <Button type="button" disabled={!active.data || active.isError} onClick={() => { setLoc(value); onClose(); }}>{t("loc.done")}</Button>
      </div>
    </div>
  </div>, document.body);
}

export function LocationSummary({ townLabel, mode = "Both", category = 0, subcategory = 0 }: { townLabel?: string } & SearchContext) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const text = useLocationText();
  void townLabel;
  return <div className="flex min-w-0 items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm">
    <MapPin className="h-4 w-4 shrink-0 text-primary" />
    <span className="min-w-0 flex-1 truncate font-medium" title={text}>{text}</span>
    <Button type="button" variant="link" onClick={() => setOpen(true)} className="h-auto shrink-0 p-0 text-sm font-semibold">{t("loc.change")}</Button>
    {open && <LocationDialog mode={mode} category={category} subcategory={subcategory} onClose={() => setOpen(false)} />}
  </div>;
}
