import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, MapPin, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { blogPosts, plans, services, steps } from "../../data/content";
import { fadeUp, Reveal, stagger } from "../../components/ui/Motion";

export function Landing() {
  return (
    <>
      <section className="relative overflow-hidden bg-dark text-white">
        <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1800&q=80')", backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="container-pad relative grid min-h-[88vh] items-center gap-10 py-20 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div variants={stagger} initial="hidden" animate="show">
            <motion.p variants={fadeUp} className="mb-4 font-bold uppercase tracking-[0.35em] text-accent">Nigeria-wide pickup intelligence</motion.p>
            <motion.h1 variants={fadeUp} className="max-w-4xl font-heading text-5xl font-bold leading-tight sm:text-7xl">Smarter Waste. Cleaner Nigeria.</motion.h1>
            <motion.p variants={fadeUp} className="mt-6 max-w-2xl text-lg text-white/80">Schedule pickups, track drivers live, and manage payments from one professional waste operations platform.</motion.p>
            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap gap-4">
              <Link to="/register" className="btn-secondary">Book a pickup <ArrowRight size={18} /></Link>
              <Link to="/services" className="btn-primary bg-white/10">Explore services</Link>
            </motion.div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.35 }} className="panel bg-white/95 text-dark">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-primary">Live dispatch</p>
                <h2 className="font-heading text-3xl font-bold">Driver arriving in 12 min</h2>
              </div>
              <Truck className="text-secondary" size={40} />
            </div>
            <div className="mt-6 grid gap-3">
              {["Lekki Phase 1", "Victoria Island", "Yaba", "Ikeja GRA"].map((place, index) => (
                <div key={place} className="flex items-center justify-between rounded-lg bg-surface p-3">
                  <span className="flex items-center gap-2 font-bold"><MapPin size={18} className="text-primary" /> {place}</span>
                  <span className="text-sm text-dark/60">Route {index + 1}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-pad">
          <Reveal><h2 className="font-heading text-4xl font-bold">Services built for Nigerian waste realities</h2></Reveal>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {services.map(({ title, text, icon: Icon }) => (
              <Reveal key={title} className="panel transition hover:-translate-y-1 hover:shadow-soft">
                <Icon className="text-primary" size={34} />
                <h3 className="mt-5 font-heading text-2xl font-bold">{title}</h3>
                <p className="mt-3 text-dark/65">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="container-pad grid gap-10 lg:grid-cols-2">
          <Reveal>
            <h2 className="font-heading text-4xl font-bold">How it works</h2>
            <div className="mt-8 grid gap-5">
              {steps.map((step, index) => (
                <div key={step.title} className="flex gap-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary font-bold text-white">{index + 1}</div>
                  <div><h3 className="font-heading text-2xl font-bold">{step.title}</h3><p className="text-dark/65">{step.text}</p></div>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal className="grid grid-cols-3 gap-4">
            {[["12k+", "clients"], ["84k+", "pickups"], ["18", "cities"]].map(([value, label]) => (
              <motion.div key={label} whileHover={{ y: -6 }} className="panel text-center">
                <p className="font-heading text-4xl font-bold text-primary">{value}</p>
                <p className="mt-2 font-bold text-dark/60">{label}</p>
              </motion.div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="py-20">
        <div className="container-pad">
          <Reveal><h2 className="font-heading text-4xl font-bold">Pricing that scales cleanly</h2></Reveal>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {plans.map((plan) => (
              <Reveal key={plan.name} className="panel">
                <h3 className="font-heading text-3xl font-bold">{plan.name}</h3>
                <p className="mt-3 text-3xl font-bold text-primary">{plan.price}</p>
                <div className="mt-6 grid gap-3">
                  {plan.features.map((feature) => <p key={feature} className="flex items-center gap-2"><CheckCircle2 className="text-accent" /> {feature}</p>)}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary py-20 text-white">
        <div className="container-pad grid gap-8 md:grid-cols-3">
          {blogPosts.map((post) => (
            <Reveal key={post.title} className="rounded-lg bg-white/10 p-6">
              <p className="font-bold text-secondary">{post.category}</p>
              <h3 className="mt-3 font-heading text-2xl font-bold">{post.title}</h3>
              <p className="mt-3 text-white/75">{post.excerpt}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
