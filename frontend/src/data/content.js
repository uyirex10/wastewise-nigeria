import { Building2, Factory, Home, Recycle, ShieldCheck, Truck, WalletCards } from "lucide-react";

export const services = [
  { title: "Residential", icon: Home, text: "Scheduled doorstep pickup for estates, apartments, and family homes." },
  { title: "Commercial", icon: Building2, text: "Reliable waste operations for offices, shops, schools, and malls." },
  { title: "Industrial", icon: Factory, text: "Bulk disposal planning, manifests, and compliant industrial handling." },
  { title: "Recycling", icon: Recycle, text: "Source-separated plastics, paper, glass, and organics collection." }
];

export const plans = [
  { name: "Basic", price: "₦3,500/mo", features: ["Weekly pickup", "Resident dashboard", "Payment receipts", "Support chat"] },
  { name: "Business", price: "₦12,000/mo", features: ["Bulk schedules", "Multiple locations", "Priority routing", "Monthly reports"] },
  { name: "Enterprise", price: "Custom", features: ["Dedicated account manager", "Zone planning", "Custom compliance", "API support"] }
];

export const steps = [
  { title: "Book", text: "Choose your waste type, preferred pickup time, and address." },
  { title: "Track", text: "Follow your assigned driver live from dispatch to arrival." },
  { title: "Pay", text: "Use Paystack-powered checkout and download receipts." }
];

export const dashboardCards = [
  { title: "Upcoming pickups", value: "3", icon: Truck },
  { title: "Payment status", value: "Paid", icon: WalletCards },
  { title: "Service score", value: "98%", icon: ShieldCheck }
];

export const blogPosts = [
  { title: "How Lagos Estates Can Reduce Collection Delays", category: "Operations", excerpt: "Route discipline, estate access windows, and clean data make pickup days calmer." },
  { title: "The Business Case for Waste Segregation", category: "Business", excerpt: "Separated waste lowers contamination and helps Nigerian businesses unlock recycling value." },
  { title: "Cleaner Markets Through Smarter Dispatch", category: "Cities", excerpt: "High-density commercial areas need pickup windows matched to peak trading patterns." }
];
