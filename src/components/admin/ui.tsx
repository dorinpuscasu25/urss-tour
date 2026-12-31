"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { localeNames, locales, type Locale } from "@/lib/types";

type Toast = { id: number; text: string; bad?: boolean; action?: { label: string; run: () => void } };
type Ask = { title: string; text?: string; yes: string; danger?: boolean };
type Ui = { toast: (text: string, options?: Omit<Toast, "id" | "text">) => void; ask: (ask: Ask) => Promise<boolean> };
const UiContext = createContext<Ui | null>(null);
export const useUi = () => useContext(UiContext)!;

export function UiProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ask, setAsk] = useState<(Ask & { resolve: (yes: boolean) => void }) | null>(null);
  const next = useRef(0);
  const toast = useCallback<Ui["toast"]>((text, options) => {
    const id = next.current++;
    setToasts((list) => [...list.slice(-2), { id, text, ...options }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), options?.action || options?.bad ? 8000 : 3500);
  }, []);
  const [value] = useState<Ui>(() => ({ toast, ask: (a) => new Promise((resolve) => setAsk({ ...a, resolve })) }));
  const answer = (yes: boolean) => { ask?.resolve(yes); setAsk(null); };
  return <UiContext.Provider value={value}>
    {children}
    {ask && <Modal title={ask.title} onClose={() => answer(false)} small>
      {ask.text && <p>{ask.text}</p>}
      <div className="ad-modal-actions"><button className="ad-button" onClick={() => answer(false)}>Renunță</button><button data-focus className={`ad-button ${ask.danger ? "ad-button-danger" : "ad-button-primary"}`} onClick={() => answer(true)}>{ask.yes}</button></div>
    </Modal>}
    <div className="ad-toasts" role="status">{toasts.map((t) => <div key={t.id} className={t.bad ? "is-bad" : ""}>{t.bad ? <CircleAlert size={18} /> : <CircleCheck size={18} />}<span>{t.text}</span>
      {t.action && <button onClick={() => { t.action!.run(); setToasts((list) => list.filter((x) => x.id !== t.id)); }}>{t.action.label}</button>}</div>)}</div>
  </UiContext.Provider>;
}

/** Rulează o acțiune de pe server și arată rezultatul pe înțelesul tuturor. */
export function useRun() {
  const { toast } = useUi();
  const [busy, setBusy] = useState(false);
  const run = useCallback(async <T extends { ok: boolean; error?: string }>(action: () => Promise<T>, success?: string): Promise<Extract<T, { ok: true }> | null> => {
    setBusy(true);
    try {
      const result = await action();
      if (!result) return null; // redirecționat la logare
      if (!result.ok) { toast(result.error ?? "Nu a mers. Încearcă din nou.", { bad: true }); return null; }
      if (success) toast(success);
      return result as Extract<T, { ok: true }>;
    } catch {
      toast("Nu am putut lua legătura cu serverul. Verifică internetul și încearcă din nou.", { bad: true });
      return null;
    } finally { setBusy(false); }
  }, [toast]);
  return { run, busy };
}

export function Modal({ title, onClose, children, small, wide }: { title: string; onClose: () => void; children: ReactNode; small?: boolean; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const el = ref.current; if (!el || el.open) return; el.showModal(); el.querySelector<HTMLElement>(".ad-modal-body :is([data-focus],input:not([type=radio],[type=file],[type=search]))")?.focus(); }, []);
  return <dialog ref={ref} className={`ad-modal ${small ? "is-small" : ""} ${wide ? "is-wide" : ""}`} aria-label={title} onCancel={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); onClose(); } }}
    onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="ad-modal-box"><header><h2>{title}</h2><button type="button" className="ad-icon-button" aria-label="Închide" onClick={onClose}><X size={20} /></button></header><div className="ad-modal-body">{children}</div></div>
  </dialog>;
}

export function PageTitle({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="ad-page-title"><div><span className="ad-eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <div className="ad-title-actions">{action}</div>}</div>;
}
export function LocaleTabs({ value, onChange }: { value: Locale; onChange: (locale: Locale) => void }) {
  return <div className="ad-segment" role="group" aria-label="Limba în care scrii">{locales.map((l) => <button type="button" key={l} aria-pressed={l === value} title={`Scrii în ${localeNames[l]}`} onClick={() => onChange(l)}>{l.toUpperCase()}</button>)}</div>;
}
