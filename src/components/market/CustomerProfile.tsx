import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, MapPin, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SelectField } from "./ui";
import { useLanguage } from "@/components/home/LanguageProvider";
import { taxonomyQuery } from "@/lib/market/hooks";
import { getMe, updateProfile } from "@/lib/market/user.functions";
import { changeProfileAddress, emptyProfile, profileAddressFields, profileSchema, type CustomerProfile } from "@/lib/market/profile";

export function CustomerProfile({ user }: { user: { id: string; email?: string } }) {
  const qc = useQueryClient();
  const { languages, setLang } = useLanguage();
  const me = useQuery({ queryKey: ["me", user.id], queryFn: () => getMe() });
  const taxonomy = useQuery(taxonomyQuery);
  const [f, setF] = useState<CustomerProfile>(emptyProfile);
  useEffect(() => { if (me.data) setF(profileSchema.parse({ ...emptyProfile, ...me.data.profile, full_name: me.data.profile.full_name || " " .trim() || "Customer" })); }, [me.data]);
  const save = useMutation({
    mutationFn: () => updateProfile({ data: profileSchema.parse(f) }),
    onSuccess: () => { setLang(f.preferred_language); toast.success("Profile saved"); qc.invalidateQueries({ queryKey: ["me"] }); },
    onError: (e) => toast.error(e.message),
  });
  if (me.isPending || taxonomy.isPending) return <Loader2 aria-label="Loading profile" className="mx-auto h-6 w-6 animate-spin text-primary" />;
  if (me.isError || taxonomy.isError) return <p role="alert" className="text-destructive">Could not load your profile. Please try again.</p>;
  const input = "w-full rounded-lg border border-border bg-background px-3.5 py-3 text-sm outline-none focus:border-primary";
  return <form onSubmit={(e) => { e.preventDefault(); save.mutate(); }} className="max-w-3xl space-y-8">
    <div><h2 className="text-2xl font-semibold">Customer profile</h2><p className="mt-2 text-sm text-muted-foreground">{user.email}</p></div>
    <fieldset className="grid gap-5 sm:grid-cols-2">
      <legend className="mb-4 text-lg font-semibold">Personal details</legend>
      <label><span className="mb-1.5 block text-sm font-semibold">Full name</span><input required autoComplete="name" className={input} maxLength={100} value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} /></label>
      <label><span className="mb-1.5 block text-sm font-semibold">Gender</span><select className={input} value={f.gender} onChange={(e) => setF({ ...f, gender: e.target.value as CustomerProfile["gender"] })}><option value="">Select gender</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option><option value="prefer_not_to_say">Prefer not to say</option></select></label>
      <label><span className="mb-1.5 block text-sm font-semibold">Profession</span><input className={input} maxLength={100} value={f.profession} onChange={(e) => setF({ ...f, profession: e.target.value })} /></label>
      <label><span className="mb-1.5 block text-sm font-semibold">Preferred language</span><select className={input} value={f.preferred_language} onChange={(e) => setF({ ...f, preferred_language: e.target.value })}>{languages.map((l) => <option key={l.code} value={l.code}>{l.name_native} ({l.name_english})</option>)}</select></label>
      <label><span className="mb-1.5 block text-sm font-semibold">Mobile number</span><input type="tel" autoComplete="tel" className={input} maxLength={30} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
    </fieldset>
    <fieldset className="border-t border-border pt-6"><legend className="pr-4 text-lg font-semibold">Address</legend>
      <div className="grid gap-4 sm:grid-cols-2">{profileAddressFields.map(({ field, level, label }, index) => {
        const previous = profileAddressFields[index - 1];
        const parent = previous ? f[previous.field] : null;
        const options = (taxonomy.data?.locations ?? []).filter((l) => l.level === level && l.parent_id === parent).map((l) => ({ value: l.id, label: l.name }));
        return <SelectField key={field} icon={MapPin} label={label} value={f[field] ?? ""} onChange={(id) => setF(changeProfileAddress(f, index, id))} options={options} disabled={!!previous && !parent} placeholder={parent && !options.length ? `No ${label.toLowerCase()} options available` : `Select ${label.toLowerCase()}`} />;
      })}</div>
      <label className="mt-5 block"><span className="mb-1.5 block text-sm font-semibold">Address</span><textarea autoComplete="street-address" rows={4} className={input} maxLength={1000} value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></label>
    </fieldset>
    <Button type="submit" disabled={save.isPending}><Save className="h-4 w-4" />{save.isPending ? "Saving…" : "Save profile"}</Button>
  </form>;
}