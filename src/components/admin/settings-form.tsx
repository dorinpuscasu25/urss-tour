"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { allGroups } from "@/lib/settings-defs";
import type { Locale, Props } from "@/lib/types";
import { saveSettings } from "@/server/admin-actions";
import { FieldDataProvider, type FieldData } from "./fields-context";
import { FieldForm } from "./fields";
import { LocaleTabs, useRun } from "./ui";

export function SettingsForm({ groupKey, initial, data }: { groupKey: string; initial: Props; data: Omit<FieldData, "anchors"> }) {
  const group = allGroups.find((g) => g.key === groupKey)!;
  const router = useRouter();
  const { run, busy } = useRun();
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [locale, setLocale] = useState<Locale>("ro");
  const changed = value !== saved;
  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);
  return <FieldDataProvider value={{ ...data, anchors: [] }}><section className="ad-card ad-settings-card">
    <div className="ad-card-heading"><div><h2>{group.label}</h2><p>{group.description}</p></div><LocaleTabs value={locale} onChange={setLocale} /></div>
    <div className="ad-settings-body"><FieldForm fields={group.fields} value={value} locale={locale} onChange={setValue} /></div>
    <div className="ad-save-bar"><span>{changed ? "Ai modificări nesalvate" : "Totul este salvat"}</span>{changed && <button className="ad-button" onClick={() => setValue(saved)}>Renunță</button>}
      <button className="ad-button ad-button-primary" disabled={!changed || busy} onClick={async () => { const result = await run(() => saveSettings(groupKey, value), "Salvat. Se vede deja pe site."); if (result) { setValue(result.value); setSaved(result.value); router.refresh(); } }}>{busy ? "Se salvează…" : "Salvează"}</button></div>
  </section></FieldDataProvider>;
}
