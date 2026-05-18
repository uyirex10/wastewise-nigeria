import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { io } from "socket.io-client";
import { CalendarClock, CheckCircle2, CreditCard, FileText, MapPin, MessageSquareWarning, PackageCheck, Truck } from "lucide-react";
import { Skeleton } from "../../components/ui/Skeleton";
import { CustomSelect, toOptions } from "../../components/ui/CustomSelect";
import { findNearestServiceArea, nigerianStates, serviceAreas, stateOptions } from "../../data/nigeria";
import { api } from "../../services/api";
import "leaflet/dist/leaflet.css";

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

const statusTone = {
  PENDING: "bg-amber-100 text-amber-800",
  ASSIGNED: "bg-blue-100 text-blue-800",
  EN_ROUTE: "bg-indigo-100 text-indigo-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-800",
  PAID: "bg-primary/10 text-primary",
  SUCCESS: "bg-emerald-100 text-emerald-800",
  FAILED: "bg-red-100 text-red-800",
  NO_PAYMENT: "bg-slate-100 text-slate-700",
  OPEN: "bg-amber-100 text-amber-800",
  IN_REVIEW: "bg-blue-100 text-blue-800",
  RESOLVED: "bg-emerald-100 text-emerald-800"
};

const wastePricing = {
  Household: { base: 3000, bin: 900, bag: 500 },
  Recycling: { base: 2500, bin: 750, bag: 400 },
  Organic: { base: 2800, bin: 800, bag: 450 },
  "Bulk commercial": { base: 10000, bin: 2200, bag: 1200 },
  Industrial: { base: 22000, bin: 5000, bag: 2500 }
};

const unitLabels = {
  bin: "Bins",
  bag: "Bags"
};

export function DashboardHome() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/pickups/summary")
      .then(({ data }) => setData(data))
      .catch(() => setData({ summary: {}, recentPickups: [] }));
  }, []);

  if (!data) return <DashboardSkeleton />;

  const cards = [
    { title: "Upcoming pickups", value: data.summary.upcomingCount || 0, icon: Truck, helper: "Scheduled and active requests" },
    { title: "Completed pickups", value: data.summary.completedCount || 0, icon: PackageCheck, helper: "Successfully serviced" },
    { title: "Open complaints", value: data.summary.openComplaints || 0, icon: MessageSquareWarning, helper: "Awaiting resolution" },
    { title: "Total paid", value: naira.format(data.summary.totalPaid || 0), icon: CreditCard, helper: "Confirmed payments" }
  ];

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ title, value, icon: Icon, helper }) => (
          <div key={title} className="panel">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-dark/60">{title}</p>
                <h2 className="mt-3 font-heading text-4xl font-bold">{value}</h2>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary"><Icon size={22} /></div>
            </div>
            <p className="mt-4 text-sm text-dark/55">{helper}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="panel">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-primary">Next pickup</p>
              <h2 className="mt-1 font-heading text-3xl font-bold">Your collection schedule</h2>
            </div>
            <CalendarClock className="text-secondary" />
          </div>
          {data.upcomingPickup ? (
            <div className="mt-6 rounded-lg border border-green-900/10 bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-heading text-2xl font-bold">{data.upcomingPickup.wasteType}</h3>
                <StatusBadge status={data.upcomingPickup.status} />
              </div>
              <p className="mt-3 text-dark/70">{formatDate(data.upcomingPickup.scheduledAt)}</p>
              <p className="mt-2 flex items-start gap-2 text-dark/65"><MapPin className="mt-0.5 shrink-0 text-primary" size={18} /> {data.upcomingPickup.address}, {data.upcomingPickup.lga}, {data.upcomingPickup.state}</p>
            </div>
          ) : (
            <EmptyState icon={Truck} title="No pickup scheduled" text="Book your next waste pickup and it will appear here with live status." actionHref="/dashboard/book" actionLabel="Book pickup" />
          )}
        </div>

        <div className="panel">
          <h2 className="font-heading text-3xl font-bold">Recent activity</h2>
          <div className="mt-5 grid gap-3">
            {data.recentPickups?.length ? data.recentPickups.map((pickup) => (
              <div key={pickup.id} className="flex items-center justify-between gap-4 rounded-lg bg-surface p-4">
                <div>
                  <p className="font-bold">{pickup.wasteType}</p>
                  <p className="text-sm text-dark/55">{formatDate(pickup.scheduledAt)}</p>
                </div>
                <StatusBadge status={pickup.status} />
              </div>
            )) : <EmptyState icon={FileText} title="No activity yet" text="Your bookings, payments, and service history will build up here." />}
          </div>
        </div>
      </div>
    </div>
  );
}

export function BookPickup() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    wasteType: "Household",
    pickupDate: "",
    pickupTime: "09:00",
    meridiem: "AM",
    address: "",
    state: "Lagos",
    lga: "Lekki",
    quantityCount: 2,
    quantityUnit: "bin",
    notes: "",
    lat: 6.4474,
    lng: 3.4723
  });

  const amount = useMemo(() => {
    const pricing = wastePricing[form.wasteType] || wastePricing.Household;
    const units = Math.max(1, Number(form.quantityCount) || 1);
    return pricing.base + units * pricing[form.quantityUnit];
  }, [form.wasteType, form.quantityCount, form.quantityUnit]);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.pickupDate || !form.pickupTime || !form.address.trim()) {
      toast.error("Choose a pickup time and enter the pickup address.");
      return;
    }

    const scheduledAt = buildDateTime(form.pickupDate, form.pickupTime, form.meridiem);
    const quantity = `${Math.max(1, Number(form.quantityCount) || 1)} ${form.quantityUnit}${Number(form.quantityCount) === 1 ? "" : "s"}`;
    setLoading(true);
    try {
      const { data } = await api.post("/pickups", { ...form, quantity, scheduledAt });
      const payment = await api.post(`/pickups/${data.pickup.id}/pay`, { amount });
      toast.success(payment.data.demoMode ? "Pickup booked. Payment is pending until Paystack is configured." : "Pickup booked. Redirecting to Paystack.");
      window.location.href = payment.data.authorizationUrl;
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not book pickup. Please check the form.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_0.9fr]">
      <form onSubmit={submit} className="panel grid gap-5">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-primary">New request</p>
          <h2 className="mt-1 font-heading text-3xl font-bold">Book a waste pickup</h2>
          <p className="mt-2 text-dark/60">Schedule collection, confirm the address, and attach payment to the request.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Waste type">
            <CustomSelect value={form.wasteType} onChange={(value) => setForm({ ...form, wasteType: value })} options={toOptions(["Household", "Recycling", "Organic", "Bulk commercial", "Industrial"])} />
          </Field>
          <Field label="Quantity">
            <div className="grid grid-cols-[1fr_130px] gap-3">
              <input className="input font-bold" type="number" min="1" max="100" value={form.quantityCount} onChange={(e) => setForm({ ...form, quantityCount: e.target.value })} />
              <CustomSelect value={form.quantityUnit} onChange={(value) => setForm({ ...form, quantityUnit: value })} options={[
                { value: "bin", label: "Bins" },
                { value: "bag", label: "Bags" }
              ]} />
            </div>
            <p className="text-xs text-dark/50">Bins are priced higher than bags because they require more handling capacity.</p>
          </Field>
          <Field label="Pickup date">
            <input className="input font-bold" type="date" value={form.pickupDate} onChange={(e) => setForm({ ...form, pickupDate: e.target.value })} />
          </Field>
          <Field label="Pickup time">
            <div className="grid grid-cols-[1fr_92px] gap-3">
              <input className="input font-bold" type="time" value={form.pickupTime} onChange={(e) => setForm({ ...form, pickupTime: e.target.value })} />
              <CustomSelect value={form.meridiem} onChange={(value) => setForm({ ...form, meridiem: value })} options={toOptions(["AM", "PM"])} />
            </div>
          </Field>
          <Field label="State">
            <CustomSelect value={form.state} onChange={(value) => {
              const area = serviceAreas[value]?.[0];
              setForm({ ...form, state: value, lga: area?.name || "", lat: area?.lat || form.lat, lng: area?.lng || form.lng });
            }} options={toOptions(stateOptions)} />
          </Field>
          <Field label="LGA">
            <CustomSelect value={form.lga} onChange={(value) => {
              const area = serviceAreas[form.state]?.find((item) => item.name === value);
              setForm({ ...form, lga: value, lat: area?.lat || form.lat, lng: area?.lng || form.lng });
            }} options={toOptions(nigerianStates[form.state] || [])} />
          </Field>
          <Field label="Estimated price">
            <div className="input flex items-center font-heading text-2xl font-bold text-primary">{naira.format(amount)}</div>
            <p className="text-xs text-dark/50">{naira.format((wastePricing[form.wasteType] || wastePricing.Household).base)} base + {form.quantityCount || 1} {unitLabels[form.quantityUnit].toLowerCase()}</p>
          </Field>
        </div>

        <Field label="Pickup address">
          <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Street, estate, landmark" />
        </Field>
        <Field label="Notes for driver">
          <textarea className="input min-h-28" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Gate code, preferred access point, special handling..." />
        </Field>
        <button disabled={loading} className="btn-secondary disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Creating request..." : `Confirm and pay ${naira.format(amount)}`}</button>
      </form>

      <div className="grid gap-5">
        <div className="panel">
          <h3 className="font-heading text-2xl font-bold">Pickup map</h3>
          <p className="mb-4 mt-2 text-sm text-dark/60">Click the map to place the pickup marker. WasteWise will match the closest supported state and LGA automatically.</p>
          <MapContainer center={[form.lat, form.lng]} zoom={12}>
            <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <MapSync lat={form.lat} lng={form.lng} />
            <MapPicker onPick={(latlng) => {
              const nearest = findNearestServiceArea(latlng.lat, latlng.lng);
              setForm({ ...form, lat: latlng.lat, lng: latlng.lng, state: nearest?.state || form.state, lga: nearest?.lga || form.lga });
              if (nearest) toast.success(`Pickup area set to ${nearest.lga}, ${nearest.state}`);
            }} />
            <Marker position={[form.lat, form.lng]} />
          </MapContainer>
          <p className="mt-3 text-sm font-bold text-primary">Marker: {form.lat.toFixed(5)}, {form.lng.toFixed(5)}</p>
          <p className="mt-1 text-sm text-dark/60">Matched area: <span className="font-bold">{form.lga}, {form.state}</span></p>
        </div>
        <div className="panel bg-dark text-white">
          <h3 className="font-heading text-2xl font-bold">What happens next?</h3>
          <div className="mt-5 grid gap-4 text-white/75">
            <p><span className="font-bold text-secondary">1.</span> WasteWise records your pickup request.</p>
            <p><span className="font-bold text-secondary">2.</span> Admin assigns an available driver.</p>
            <p><span className="font-bold text-secondary">3.</span> You track pickup progress from your dashboard.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Pickups() {
  const [pickups, setPickups] = useState(null);

  useEffect(() => {
    api.get("/pickups").then(({ data }) => setPickups(data.pickups)).catch(() => setPickups([]));
  }, []);

  if (!pickups) return <Skeleton className="h-64" />;
  if (!pickups.length) return <EmptyState icon={Truck} title="No pickups yet" text="Create your first pickup request and track every status update here." actionHref="/dashboard/book" actionLabel="Book pickup" />;

  return (
    <div className="panel overflow-x-auto">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-3xl font-bold">Pickup history</h2>
          <p className="text-dark/60">Every request linked to your account.</p>
        </div>
      </div>
      <table className="w-full min-w-[820px] text-left">
        <thead>
          <tr className="border-b text-sm text-dark/55">
            <th className="py-3">Waste</th>
            <th>Date</th>
            <th>Address</th>
            <th>Driver</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {pickups.map((pickup) => (
            <tr key={pickup.id} className="border-b last:border-0">
              <td className="py-4 font-bold">{pickup.wasteType}<p className="text-sm font-normal text-dark/55">{pickup.quantity || "Quantity not specified"}</p></td>
              <td>{formatDate(pickup.scheduledAt)}</td>
              <td>{pickup.address}</td>
              <td>{pickup.driver?.user?.name || "Awaiting assignment"}</td>
              <td><StatusBadge status={pickup.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Tracking() {
  const [position, setPosition] = useState([6.5244, 3.3792]);
  const [lastUpdate, setLastUpdate] = useState("");

  useEffect(() => {
    const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000");
    socket.on("driver-location", ({ lat, lng, timestamp }) => {
      setPosition([lat, lng]);
      setLastUpdate(timestamp ? formatDate(timestamp) : new Date().toLocaleTimeString());
    });
    return () => socket.disconnect();
  }, []);

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
      <div className="panel">
        <h2 className="mb-2 font-heading text-3xl font-bold">Live driver tracking</h2>
        <p className="mb-5 text-dark/60">When a driver shares location for your assigned pickup, their position appears here in real time.</p>
        <MapContainer center={position} zoom={12}>
          <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Marker position={position} />
        </MapContainer>
      </div>
      <div className="panel">
        <h3 className="font-heading text-2xl font-bold">Tracking status</h3>
        <div className="mt-5 rounded-lg bg-surface p-4">
          <p className="text-sm font-bold text-dark/55">Current location</p>
          <p className="mt-1 font-bold">{position[0].toFixed(4)}, {position[1].toFixed(4)}</p>
        </div>
        <div className="mt-4 rounded-lg bg-surface p-4">
          <p className="text-sm font-bold text-dark/55">Last update</p>
          <p className="mt-1 font-bold">{lastUpdate || "Waiting for driver signal"}</p>
        </div>
      </div>
    </div>
  );
}

export function Payments() {
  const [payments, setPayments] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const loadPayments = () => {
    api.get("/payments").then(({ data }) => setPayments(data.payments)).catch(() => setPayments([]));
  };

  useEffect(loadPayments, []);

  if (!payments) return <Skeleton className="h-64" />;
  if (!payments.length) return <EmptyState icon={CreditCard} title="No payments yet" text="Payments created from pickup bookings will appear here with receipt details." actionHref="/dashboard/book" actionLabel="Book pickup" />;

  const retryPayment = async (payment) => {
    if (!payment.pickupId) return;
    const { data } = await api.post(`/pickups/${payment.pickupId}/pay`, { amount: payment.amount });
    toast.success(data.demoMode ? "Paystack test keys are needed for checkout." : "Redirecting to checkout.");
    window.location.href = data.authorizationUrl;
  };

  const completeSandbox = async (payment) => {
    const { data } = await api.post(`/payments/${payment.id}/sandbox-complete`);
    toast.success(data.message);
    loadPayments();
  };

  const printReceipt = (payment) => {
    setReceipt(payment);
    setTimeout(() => window.print(), 80);
  };

  return (
    <div className="grid gap-5">
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-5">
        <h3 className="font-heading text-2xl font-bold">How payment works</h3>
        <p className="mt-2 text-dark/65">Pending means a pickup request has a payment reference but checkout has not been completed. Use Sandbox success for portfolio demos now, then plug in Paystack test keys later for real checkout.</p>
      </div>
      <div className="panel overflow-x-auto">
      <h2 className="mb-5 font-heading text-3xl font-bold">Payment history</h2>
      <table className="w-full min-w-[760px] text-left">
        <thead>
          <tr className="border-b text-sm text-dark/55">
            <th className="py-3">Reference</th>
            <th>Pickup</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id} className="border-b last:border-0">
              <td className="py-4 font-mono text-sm">{payment.reference}</td>
              <td>{payment.pickup?.wasteType || "Subscription/payment"}</td>
              <td className="font-bold">{naira.format(payment.amount)}</td>
              <td><StatusBadge status={payment.status} /></td>
              <td>{formatDate(payment.createdAt)}</td>
              <td>
                <div className="flex flex-wrap gap-2">
                  {payment.status === "PENDING" && <button className="btn-secondary px-3 py-2" onClick={() => completeSandbox(payment)}>Sandbox success</button>}
                  {payment.status === "PENDING" && <button className="btn-primary px-3 py-2" onClick={() => retryPayment(payment)}>Paystack</button>}
                  {payment.status === "SUCCESS" && <button className="btn-primary px-3 py-2" onClick={() => printReceipt(payment)}>Receipt</button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {receipt && <Receipt payment={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}

export function Complaints() {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [complaints, setComplaints] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadComplaints = () => {
    api.get("/complaints").then(({ data }) => setComplaints(data.complaints)).catch(() => setComplaints([]));
  };

  useEffect(loadComplaints, []);

  const submit = async (event) => {
    event.preventDefault();
    if (!subject.trim() || !message.trim()) {
      toast.error("Add a subject and message.");
      return;
    }
    setLoading(true);
    try {
      await api.post("/complaints", { subject, message });
      setSubject("");
      setMessage("");
      toast.success("Complaint submitted");
      loadComplaints();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not submit complaint.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
      <form onSubmit={submit} className="panel grid gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-primary">Support</p>
          <h2 className="mt-1 font-heading text-3xl font-bold">Submit a complaint</h2>
          <p className="mt-2 text-dark/60">Report missed pickups, payment issues, driver delays, or service quality concerns.</p>
        </div>
        <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" />
        <textarea className="input min-h-40" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe the issue clearly" />
        <button disabled={loading} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Submitting..." : "Send complaint"}</button>
      </form>

      <div className="panel">
        <h2 className="font-heading text-3xl font-bold">Complaint status</h2>
        <div className="mt-5 grid gap-3">
          {!complaints ? <Skeleton className="h-40" /> : complaints.length ? complaints.map((complaint) => (
            <div key={complaint.id} className="rounded-lg border border-green-900/10 bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-bold">{complaint.subject}</h3>
                <StatusBadge status={complaint.status} />
              </div>
              <p className="mt-2 text-sm text-dark/65">{complaint.message}</p>
              {complaint.adminReply && <p className="mt-3 rounded-lg bg-white p-3 text-sm text-dark/70"><span className="font-bold">Admin reply:</span> {complaint.adminReply}</p>}
            </div>
          )) : <EmptyState icon={CheckCircle2} title="No complaints" text="Great service history so far. Any complaint you submit will be tracked here." />}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return <label className="grid gap-2"><span className="text-sm font-bold text-dark/65">{label}</span>{children}</label>;
}

function StatusBadge({ status }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${statusTone[status] || "bg-slate-100 text-slate-700"}`}>{String(status || "UNKNOWN").replace("_", " ")}</span>;
}

function EmptyState({ icon: Icon, title, text, actionHref, actionLabel }) {
  return (
    <div className="rounded-lg border border-dashed border-green-900/20 bg-white p-8 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-lg bg-primary/10 text-primary"><Icon size={24} /></div>
      <h3 className="mt-4 font-heading text-2xl font-bold">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-dark/60">{text}</p>
      {actionHref && <a className="btn-secondary mt-5" href={actionHref}>{actionLabel}</a>}
    </div>
  );
}

function DashboardSkeleton() {
  return <div className="grid gap-5"><div className="grid gap-5 md:grid-cols-4"><Skeleton className="h-36" /><Skeleton className="h-36" /><Skeleton className="h-36" /><Skeleton className="h-36" /></div><Skeleton className="h-72" /></div>;
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(date));
}

function buildDateTime(date, time, meridiem) {
  const [rawHour, minute] = time.split(":").map(Number);
  let hour = rawHour;
  if (meridiem === "PM" && hour < 12) hour += 12;
  if (meridiem === "AM" && hour === 12) hour = 0;
  return `${date}T${String(hour).padStart(2, "0")}:${String(minute || 0).padStart(2, "0")}:00`;
}

function MapPicker({ onPick }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng);
    }
  });
  return null;
}

function MapSync({ lat, lng }) {
  const map = useMap();

  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: true });
  }, [lat, lng, map]);

  return null;
}

function Receipt({ payment, onClose }) {
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-dark/50 p-4 print:static print:bg-white">
      <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-soft print:shadow-none">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-heading text-3xl font-bold text-primary">WasteWise Nigeria</h2>
            <p className="mt-1 text-sm text-dark/60">Payment receipt</p>
          </div>
          <StatusBadge status={payment.status} />
        </div>
        <div className="mt-6 grid gap-3 rounded-lg bg-surface p-4">
          <ReceiptRow label="Reference" value={payment.reference} />
          <ReceiptRow label="Pickup" value={payment.pickup?.wasteType || "Waste service"} />
          <ReceiptRow label="Amount" value={naira.format(payment.amount)} />
          <ReceiptRow label="Channel" value={payment.channel || "sandbox"} />
          <ReceiptRow label="Date" value={formatDate(payment.paidAt || payment.createdAt)} />
        </div>
        <div className="mt-5 flex justify-end gap-3 print:hidden">
          <button className="rounded-lg bg-slate-100 px-4 py-2 font-bold" onClick={onClose}>Close</button>
          <button className="btn-primary px-4 py-2" onClick={() => window.print()}>Print</button>
        </div>
      </div>
    </div>
  );
}

function ReceiptRow({ label, value }) {
  return <div className="flex justify-between gap-4 border-b border-green-900/10 pb-2 last:border-0 last:pb-0"><span className="font-bold text-dark/55">{label}</span><span className="text-right font-bold">{value}</span></div>;
}
