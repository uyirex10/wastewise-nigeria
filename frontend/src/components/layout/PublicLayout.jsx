import { Instagram, Linkedin, Menu, MessageCircle, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { contact } from "../../config/contact";

const links = [
  ["About", "/about"],
  ["Services", "/services"],
  ["Pricing", "/pricing"],
  ["Blog", "/blog"],
  ["FAQ", "/faq"],
  ["Contact", "/contact"]
];

export function PublicLayout() {
  const [open, setOpen] = useState(false);
  const whatsapp = import.meta.env.VITE_WHATSAPP_NUMBER || contact.whatsappNumber;

  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-40 border-b border-green-900/10 bg-white/90 backdrop-blur">
        <nav className="container-pad flex h-20 items-center justify-between">
          <Link to="/" className="font-heading text-2xl font-bold text-primary">WasteWise Nigeria</Link>
          <div className="hidden items-center gap-6 lg:flex">
            {links.map(([label, to]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `text-sm font-bold ${isActive ? "text-primary" : "text-dark/70 hover:text-primary"}`}>
                {label}
              </NavLink>
            ))}
          </div>
          <div className="hidden items-center gap-3 lg:flex">
            <Link to="/login" className="font-bold text-primary">Login</Link>
            <Link to="/register" className="btn-secondary">Get started</Link>
          </div>
          <button className="rounded-lg border p-2 lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
            {open ? <X /> : <Menu />}
          </button>
        </nav>
        {open && (
          <div className="container-pad grid gap-3 pb-5 lg:hidden">
            {links.map(([label, to]) => <Link key={to} to={to} onClick={() => setOpen(false)} className="font-bold">{label}</Link>)}
            <Link to="/login" className="btn-primary">Login</Link>
          </div>
        )}
      </header>
      <Outlet />
      <footer className="bg-dark py-12 text-white">
        <div className="container-pad grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <h2 className="font-heading text-3xl font-bold">WasteWise Nigeria</h2>
            <p className="mt-3 max-w-md text-white/70">Clean routing, accountable payments, and live pickup visibility for Nigerian homes and businesses.</p>
          </div>
          <div>
            <h3 className="font-bold">Contact</h3>
            <p className="mt-3 text-white/70">
              <a className="hover:text-accent" href={`mailto:${contact.email}`}>{contact.email}</a><br />
              <a className="hover:text-accent" href={contact.phoneHref}>{contact.phoneDisplay}</a>
            </p>
          </div>
          <div>
            <h3 className="font-bold">Socials</h3>
            <div className="mt-3 flex items-center gap-3 text-white/70">
              <a className="grid h-10 w-10 place-items-center rounded-lg bg-white/10 transition hover:bg-accent hover:text-dark" href={contact.socials.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram size={18} />
              </a>
              <a className="grid h-10 w-10 place-items-center rounded-lg bg-white/10 transition hover:bg-accent hover:text-dark" href={contact.socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <Linkedin size={18} />
              </a>
              <a className="grid h-10 w-10 place-items-center rounded-lg bg-white/10 text-sm font-black transition hover:bg-accent hover:text-dark" href={contact.socials.x} target="_blank" rel="noreferrer" aria-label="X">
                X
              </a>
            </div>
          </div>
        </div>
      </footer>
      <a className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-accent text-dark shadow-soft" href={`https://wa.me/${whatsapp}`} aria-label="Chat on WhatsApp">
        <MessageCircle />
      </a>
    </div>
  );
}
