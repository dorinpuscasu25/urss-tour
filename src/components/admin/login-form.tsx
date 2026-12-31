"use client";
import { useActionState } from "react";
import { loginAction } from "@/server/admin-actions";

export function LoginForm() {
  const [error, action, busy] = useActionState(loginAction, null);
  return <main className="ad-login"><form action={action}>
    <span className="ad-mark">RR</span><h1>Administrare</h1><p>Intră în cont ca să editezi site-ul.</p>
    <label>Email<input name="email" type="email" autoComplete="username" required autoFocus /></label>
    <label>Parolă<input name="password" type="password" autoComplete="current-password" required /></label>
    {error && <p className="ad-error" role="alert">{error}</p>}
    <button className="ad-button ad-button-primary" disabled={busy}>{busy ? "Se verifică…" : "Intră în cont"}</button>
    <small>Ai uitat parola? Cere-i altui administrator să îți pună una nouă.</small>
  </form></main>;
}
