import { useEffect, useState } from "react";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import { Reveal } from "../../components/ui/Motion";
import { contact } from "../../config/contact";
import { blogPosts, plans, services } from "../../data/content";
import { api } from "../../services/api";
import "leaflet/dist/leaflet.css";

export function About() {
  return <Page title="Mission-led waste operations" intro="We help Nigerian communities move from uncertain collection to accountable, data-led sanitation.">
    <div className="grid gap-5 md:grid-cols-3">{["Reliability", "Transparency", "Circular value"].map((value) => <Reveal key={value} className="panel"><h3 className="font-heading text-2xl font-bold">{value}</h3><p className="mt-3 text-dark/65">Practical systems, strong field teams, and measurable service quality.</p></Reveal>)}</div>
    <div className="mt-12 grid gap-5 md:grid-cols-3">{["Ada Operations", "Tunde Dispatch", "Mariam Growth"].map((name) => <Reveal key={name} className="panel"><div className="h-36 rounded-lg bg-gradient-to-br from-primary to-accent" /><h3 className="mt-4 font-heading text-xl font-bold">{name}</h3><p className="text-dark/60">WasteWise leadership team</p></Reveal>)}</div>
  </Page>;
}

export function Services() {
  return <Page title="Waste services for every operating scale" intro="Residential, commercial, industrial, and recycling services with pickup visibility built in.">
    <div className="grid gap-5 md:grid-cols-2">{services.map(({ title, text, icon: Icon }) => <Reveal key={title} className="panel"><Icon className="text-primary" size={36} /><h3 className="mt-4 font-heading text-3xl font-bold">{title}</h3><p className="mt-3 text-dark/65">{text}</p></Reveal>)}</div>
  </Page>;
}

export function Pricing() {
  return <Page title="Simple pricing in Naira" intro="Start with a monthly plan and scale to multi-location waste operations when ready.">
    <div className="grid gap-5 md:grid-cols-3">{plans.map((plan) => <Reveal key={plan.name} className="panel"><h3 className="font-heading text-3xl font-bold">{plan.name}</h3><p className="mt-3 text-3xl font-bold text-primary">{plan.price}</p>{plan.features.map((f) => <p key={f} className="mt-3 text-dark/70">{f}</p>)}</Reveal>)}</div>
  </Page>;
}

export function Blog() {
  const [posts, setPosts] = useState(null);
  const [category, setCategory] = useState("All");

  useEffect(() => {
    api.get("/blog").then(({ data }) => setPosts(data.posts.length ? data.posts : blogPosts)).catch(() => setPosts(blogPosts));
  }, []);

  const source = posts || blogPosts;
  const categories = ["All", ...new Set(source.map((post) => post.category))];
  const visible = category === "All" ? source : source.filter((post) => post.category === category);
  return <Page title="WasteWise field notes" intro="Operational guides and Nigerian waste management insights.">
    <div className="mb-6 flex flex-wrap gap-2">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`rounded-lg px-4 py-2 font-bold ${category === item ? "bg-primary text-white" : "bg-white"}`}>{item}</button>)}</div>
    <div className="grid gap-5 md:grid-cols-3">{visible.map((post) => <Reveal key={post.id || post.title} className="panel"><p className="font-bold text-secondary">{post.category}</p><h3 className="mt-3 font-heading text-2xl font-bold">{post.title}</h3><p className="mt-3 text-dark/65">{post.excerpt}</p></Reveal>)}</div>
  </Page>;
}

export function Contact() {
  return <Page title="Talk to WasteWise" intro="Reach our team for estate onboarding, business contracts, or driver partnerships.">
    <div className="grid gap-8 lg:grid-cols-2">
      <Reveal className="panel">
        <form className="grid gap-4">
          <input className="input" placeholder="Name" />
          <input className="input" placeholder="Email" />
          <textarea className="input min-h-36" placeholder="Message" />
          <button className="btn-primary">Send message</button>
        </form>
        <div className="mt-6 grid gap-3 rounded-lg bg-surface p-5 text-sm text-dark/70">
          <a className="font-bold text-primary" href={contact.phoneHref}>{contact.phoneDisplay}</a>
          <a className="font-bold text-primary" href={contact.whatsappHref} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
          <div className="flex flex-wrap gap-3">
            <a className="font-bold text-primary" href={contact.socials.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="font-bold text-primary" href={contact.socials.instagram} target="_blank" rel="noreferrer">Instagram</a>
            <a className="font-bold text-primary" href={contact.socials.x} target="_blank" rel="noreferrer">X</a>
          </div>
        </div>
      </Reveal>
      <Reveal className="panel"><MapContainer center={[6.5244, 3.3792]} zoom={11}><TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /><Marker position={[6.5244, 3.3792]} /></MapContainer></Reveal>
    </div>
  </Page>;
}

export function FAQ() {
  const faqs = ["How do I schedule a pickup?", "Can businesses add multiple locations?", "How does driver tracking work?", "Can I pay in Naira online?"];
  return <Page title="Frequently asked questions" intro="Straight answers for residents, businesses, drivers, and administrators.">
    <div className="grid gap-4">{faqs.map((q) => <Reveal key={q} className="panel"><details><summary className="cursor-pointer font-heading text-xl font-bold">{q}</summary><p className="mt-3 text-dark/65">Use your dashboard to manage the workflow, and WasteWise will keep status, payments, and notifications in sync.</p></details></Reveal>)}</div>
  </Page>;
}

function Page({ title, intro, children }) {
  return <main className="py-20"><div className="container-pad"><Reveal><h1 className="max-w-3xl font-heading text-5xl font-bold">{title}</h1><p className="mt-4 max-w-2xl text-lg text-dark/65">{intro}</p></Reveal><div className="mt-10">{children}</div></div></main>;
}
