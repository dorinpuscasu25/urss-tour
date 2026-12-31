"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Compass, FileText, Image as ImageIcon, Inbox, Languages, LayoutDashboard, LogOut, Mail, Menu, Newspaper, Quote, Settings, ShieldCheck, X } from "lucide-react";
import { logoutAction } from "@/server/admin-actions";

const navigation = [
  { label: "Privire de ansamblu", items: [{ href: "/admin", label: "Acasă", icon: LayoutDashboard }, { href: "/admin/requests", label: "Cereri de rezervare", icon: Inbox }] },
  { label: "Conținut", items: [{ href: "/admin/pages", label: "Pagini", icon: FileText }, { href: "/admin/tours", label: "Tururi", icon: Compass }, { href: "/admin/articles", label: "Jurnal", icon: Newspaper }, { href: "/admin/reviews", label: "Recenzii", icon: Quote }, { href: "/admin/media", label: "Fotografii", icon: ImageIcon }, { href: "/admin/translations", label: "Traduceri", icon: Languages }] },
  { label: "Administrare", items: [{ href: "/admin/settings", label: "Setări site", icon: Settings }, { href: "/admin/subscribers", label: "Abonați", icon: Mail }, { href: "/admin/team", label: "Administratori", icon: ShieldCheck }] },
];
export function Shell({ name, email, site, mark, fresh, children }: { name: string; email: string; site: string; mark: string; fresh: number; children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return <div className="admin-workspace">
    <aside className={`ad-sidebar ${open ? "is-open" : ""}`}>
      <Link href="/admin" className="ad-brand" onClick={() => setOpen(false)}><span className="ad-mark">{mark}</span><span><strong>{site}</strong><small>Administrare</small></span></Link>
      <button className="ad-icon-button ad-mobile-close" aria-label="Închide meniul" onClick={() => setOpen(false)}><X size={20} /></button>
      <nav aria-label="Meniu administrare">{navigation.map((group) => <div className="ad-nav-group" key={group.label}><p>{group.label}</p>{group.items.map((item) => {
        const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
        return <Link key={item.href} href={item.href} className={active ? "active" : ""} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}><item.icon size={18} /><span>{item.label}</span>{item.href === "/admin/requests" && fresh > 0 && <b aria-label={`${fresh} cereri noi`}>{fresh}</b>}</Link>;
      })}</div>)}</nav>
      <div className="ad-sidebar-bottom">
        <a href="/" target="_blank" className="ad-website-link">Deschide site-ul<ArrowUpRight size={16} /></a>
        <div className="ad-sidebar-profile"><Link href="/admin/profile" title="Contul meu"><span className="ad-avatar">{name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span><span><strong>{name}</strong><small>{email}</small></span></Link>
          <form action={logoutAction}><button className="ad-icon-button" aria-label="Ieși din cont" title="Ieși din cont"><LogOut size={17} /></button></form></div>
      </div>
    </aside>
    {open && <button className="ad-sidebar-backdrop" aria-label="Închide meniul" onClick={() => setOpen(false)} />}
    <div className="ad-main"><header className="ad-mobile-bar"><button className="ad-icon-button" aria-label="Deschide meniul" onClick={() => setOpen(true)}><Menu size={22} /></button><strong>{site}</strong></header><div className="ad-content">{children}</div></div>
  </div>;
}
