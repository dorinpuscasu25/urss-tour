"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <main className="ad-login"><div><h1>Ceva nu a mers</h1><p>Încearcă din nou. Dacă se repetă, verifică dacă baza de date este pornită.</p><button className="ad-button ad-button-primary" onClick={reset}>Încearcă din nou</button></div></main>;
}
