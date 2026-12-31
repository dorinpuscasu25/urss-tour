import Link from "next/link";
export default function NotFound() {
  return <main className="ad-login"><div><h1>Nu am găsit pagina</h1><p>Poate a fost ștearsă între timp.</p><Link className="ad-button ad-button-primary" href="/admin">Înapoi în admin</Link></div></main>;
}
