import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-surface p-6 text-center">
      <div>
        <motion.div animate={{ rotate: [0, -8, 8, 0], y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 }} className="mx-auto grid h-36 w-36 place-items-center rounded-full bg-primary text-6xl font-bold text-white">404</motion.div>
        <h1 className="mt-8 font-heading text-4xl font-bold">This route missed pickup day</h1>
        <p className="mt-3 text-dark/65">Let’s get you back to a working WasteWise page.</p>
        <Link to="/" className="btn-secondary mt-6">Go home</Link>
      </div>
    </main>
  );
}
