import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function PhotoGallery({ images, title, sold }: { images: string[]; title: string; sold?: boolean }) {
  const photos = [...new Set(images.filter(Boolean))];
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const current = Math.min(index, Math.max(0, photos.length - 1));
  const move = (step: number) => { if (photos.length) setIndex((current + step + photos.length) % photos.length); };
  const arrows = <>{photos.length > 1 && <><Button type="button" variant="secondary" size="icon" aria-label="Previous photo" title="Previous photo" onClick={() => move(-1)} className="absolute left-3 top-1/2 -translate-y-1/2"><ChevronLeft /></Button><Button type="button" variant="secondary" size="icon" aria-label="Next photo" title="Next photo" onClick={() => move(1)} className="absolute right-3 top-1/2 -translate-y-1/2"><ChevronRight /></Button></>}</>;
  return <div onKeyDown={(e) => { if (e.key === "ArrowLeft") move(-1); if (e.key === "ArrowRight") move(1); }}>
    <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted" onTouchStart={(e) => { e.currentTarget.dataset["touchX"] = String(e.touches[0]?.clientX ?? 0); }} onTouchEnd={(e) => { const delta = (e.changedTouches[0]?.clientX ?? 0) - Number(e.currentTarget.dataset["touchX"]); if (photos.length > 1 && Math.abs(delta) > 50) move(delta < 0 ? 1 : -1); }}>
      {photos[current] ? <img src={photos[current]} alt={`${title} — photo ${current + 1}`} width={1536} height={1024} decoding="async" className="h-full w-full object-contain" /> : <div className="grid h-full place-items-center text-muted-foreground"><ImageOff className="h-10 w-10" /></div>}
      {sold && <span className="absolute left-3 top-3 rounded-md bg-destructive px-3 py-1 text-sm font-semibold text-destructive-foreground">Sold</span>}
      {arrows}
      {!!photos.length && <><span aria-live="polite" className="absolute bottom-3 left-3 rounded-md bg-background/90 px-3 py-1 text-xs font-semibold">{current + 1} / {photos.length}</span><Button type="button" variant="secondary" size="icon" className="absolute bottom-3 right-3" aria-label="View full-size photo" title="View full-size photo" onClick={() => setExpanded(true)}><Expand /></Button></>}
    </div>
    {photos.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto pb-1">{photos.map((src, i) => <Button type="button" key={src} variant="ghost" aria-label={`Show photo ${i + 1}`} aria-pressed={current === i} onClick={() => setIndex(i)} className={cn("h-20 w-24 shrink-0 overflow-hidden rounded-md border-2 p-0", current === i ? "border-primary" : "border-transparent")}><img src={src} alt={`${title} thumbnail ${i + 1}`} loading="lazy" decoding="async" width={96} height={80} className="h-full w-full object-cover" /></Button>)}</div>}
    <Dialog open={expanded} onOpenChange={setExpanded}><DialogContent aria-describedby={undefined} className="max-w-6xl"><DialogTitle>{title} · {current + 1} / {photos.length}</DialogTitle><div className="relative h-[65vh] min-h-0 bg-muted">{photos[current] && <img src={photos[current]} alt={`${title} — photo ${current + 1}`} className="h-full w-full object-contain" />}{arrows}</div></DialogContent></Dialog>
  </div>;
}