import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { MapContainer, Polygon, TileLayer } from "react-leaflet";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, Banknote, Building2, Car, CheckCircle2, MapPinned, Search, Trash2, TrendingUp, Truck, Users } from "lucide-react";
import { Skeleton } from "../../components/ui/Skeleton";
import { CustomSelect, toOptions } from "../../components/ui/CustomSelect";
import { api } from "../../services/api";
import "leaflet/dist/leaflet.css";

const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

const pickupStatuses = ["PENDING", "PAID", "ASSIGNED", "EN_ROUTE", "COMPLETED", "CANCELLED"];
const complaintStatuses = ["OPEN", "IN_REVIEW", "RESOLVED"];
const roles = ["", "RESIDENT", "BUSINESS", "DRIVER", "ADMIN"];

const tone = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-primary/10 text-primary",
  ASSIGNED: "bg-blue-100 text-blue-800",
  EN_ROUTE: "bg-indigo-100 text-indigo-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-800",
  OPEN: "bg-amber-100 text-amber-800",
  IN_REVIEW: "bg-blue-100 text-blue-800",
  RESOLVED: "bg-emerald-100 text-emerald-800",
  SUCCESS: "bg-emerald-100 text-emerald-800",
  FAILED: "bg-red-100 text-red-800"
};

export function AdminHome() {
  const [stats, setStats] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    api.get("/admin/stats")
      .then(({ data }) => setStats(data))
      .catch(() => setStats({ revenue: 0, pickupsToday: 0, activeDrivers: 0, openComplaints: 0, totalUsers: 0, pendingJobs: 0, recentJobs: [] }));
  }, []);

  if (!stats) return <DashboardSkeleton />;

  const deleteJob = async (job) => {
    setPendingDelete(job.id);
    toast((t) => (
      <div className="grid gap-3">
        <p className="font-bold">Delete pickup for {job.user?.name || "customer"}?</p>
        <div className="flex gap-2">
          <button className="rounded-lg bg-red-600 px-3 py-2 font-bold text-white" onClick={async () => { toast.dismiss(t.id); await confirmDeleteJob(job.id); }}>Delete</button>
          <button className="rounded-lg bg-slate-100 px-3 py-2 font-bold" onClick={() => { setPendingDelete(null); toast.dismiss(t.id); }}>Cancel</button>
        </div>
      </div>
    ));
  };

  const confirmDeleteJob = async (jobId) => {
    await api.delete(`/admin/jobs/${jobId}`);
    toast.success("Job deleted");
    const { data } = await api.get("/admin/stats");
    setStats(data);
    setPendingDelete(null);
  };

  const cards = [
    { label: "Revenue", value: naira.format(stats.revenue), icon: Banknote, helper: "Confirmed Paystack payments" },
    { label: "Pickups today", value: stats.pickupsToday, icon: Truck, helper: "Scheduled for today onward" },
    { label: "Active drivers", value: stats.activeDrivers, icon: Car, helper: "Available for assignment" },
    { label: "Open complaints", value: stats.openComplaints, icon: AlertTriangle, helper: "Needs team attention" },
    { label: "Total users", value: stats.totalUsers, icon: Users, helper: "Registered accounts" },
    { label: "Pending jobs", value: stats.pendingJobs, icon: CheckCircle2, helper: "Ready for assignment" }
  ];

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, helper }) => (
          <div key={label} className="panel">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-dark/60">{label}</p>
                <h2 className="mt-3 font-heading text-4xl font-bold">{value}</h2>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-lg bg-primary/10 text-primary"><Icon size={22} /></div>
            </div>
            <p className="mt-4 text-sm text-dark/55">{helper}</p>
          </div>
        ))}
      </div>
      <div className="panel">
        <h2 className="font-heading text-3xl font-bold">Recent jobs</h2>
        <div className="mt-5 grid gap-3">
          {stats.recentJobs?.length ? stats.recentJobs.map((job) => (
            <div key={job.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-surface p-4">
              <div>
                <p className="font-bold">{job.wasteType} for {job.user?.name}</p>
                <p className="text-sm text-dark/55">{job.address}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={job.status} />
                <button className="rounded-lg border border-red-200 bg-white p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50" disabled={pendingDelete === job.id} onClick={() => deleteJob(job)} title="Delete invalid job">
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          )) : <EmptyState title="No jobs yet" text="Resident and business pickup requests will appear here." />}
        </div>
      </div>
    </div>
  );
}

export function AdminUsers() {
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  const load = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (role) params.set("role", role);
    api.get(`/admin/users?${params}`).then(({ data }) => setUsers(data.users)).catch(() => setUsers([]));
  };

  useEffect(() => { load(); }, [role]);

  const promote = async (user, nextRole) => {
    await api.put(`/admin/users/${user.id}`, { role: nextRole });
    toast.success("User updated");
    load();
  };

  return (
    <AdminPanel title="Users" subtitle="Search users, verify accounts, and assign operational roles.">
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative min-w-64 flex-1">
          <Search className="absolute left-3 top-3.5 text-dark/40" size={18} />
          <input className="input pl-10" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} placeholder="Search name or email" />
        </div>
        <CustomSelect className="w-48" value={role} onChange={setRole} options={roles.map((item) => ({ value: item, label: item || "All roles" }))} />
        <button className="btn-primary" onClick={load}>Search</button>
      </div>
      {!users ? <Skeleton className="h-60" /> : (
        <Table headers={["Name", "Contact", "Role", "Verified", "Action"]}>
          {users.map((user) => (
            <tr key={user.id} className="border-b last:border-0">
              <td className="py-4 font-bold">{user.name}<p className="text-sm font-normal text-dark/50">{user.state || "No state"} {user.lga ? `· ${user.lga}` : ""}</p></td>
              <td>{user.email}<p className="text-sm text-dark/50">{user.phone || "No phone"}</p></td>
              <td><StatusBadge status={user.role} /></td>
              <td>{user.emailVerified ? "Yes" : "No"}</td>
              <td>
                <CustomSelect value={user.role} onChange={(value) => promote(user, value)} options={toOptions(roles.filter(Boolean))} />
              </td>
            </tr>
          ))}
        </Table>
      )}
    </AdminPanel>
  );
}

export function AdminBusinesses() {
  const [businesses, setBusinesses] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    Promise.all([api.get("/admin/businesses"), api.get("/admin/business-stats")])
      .then(([businessRes, statsRes]) => {
        setBusinesses(businessRes.data.businesses);
        setStats(statsRes.data);
      })
      .catch(() => {
        setBusinesses([]);
        setStats({ businessAccounts: 0, locations: 0, activeSchedules: 0, businessRevenue: 0 });
      });
  }, []);

  const cards = [
    { label: "Business accounts", value: stats?.businessAccounts || 0, icon: Building2 },
    { label: "Saved locations", value: stats?.locations || 0, icon: MapPinned },
    { label: "Active schedules", value: stats?.activeSchedules || 0, icon: TrendingUp },
    { label: "Business revenue", value: naira.format(stats?.businessRevenue || 0), icon: Banknote }
  ];

  return (
    <AdminPanel title="Businesses" subtitle="Monitor business accounts, branches, recurring schedules, and commercial pickup activity.">
      {!businesses || !stats ? <Skeleton className="h-72" /> : (
        <div className="grid gap-5">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ label, value, icon: Icon }) => (
              <div key={label} className="panel">
                <Icon className="text-primary" />
                <h3 className="mt-4 font-heading text-3xl font-bold">{value}</h3>
                <p className="text-sm font-bold text-dark/60">{label}</p>
              </div>
            ))}
          </div>
          {businesses.length ? businesses.map((business) => (
            <div key={business.id} className="panel">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-widest text-primary">Business account</p>
                  <h3 className="mt-1 font-heading text-3xl font-bold">{business.name}</h3>
                  <p className="text-dark/60">{business.email} {business.phone ? `- ${business.phone}` : ""}</p>
                </div>
                <div className="rounded-lg bg-primary/10 px-4 py-3 text-right">
                  <p className="text-xs font-bold uppercase text-primary">Paid</p>
                  <p className="font-heading text-2xl font-bold">{naira.format(business.totalPaid || 0)}</p>
                </div>
              </div>
              <div className="mt-5 grid gap-4 lg:grid-cols-3">
                <BusinessMini title="Locations" value={business.locations.length} lines={business.locations.map((location) => `${location.name} - ${location.lga}, ${location.state}`)} />
                <BusinessMini title="Active schedules" value={business.activeSchedules} lines={business.schedules.map((schedule) => `${schedule.wasteType} - ${schedule.frequency}`)} />
                <BusinessMini title="Recent pickups" value={business.recentPickups.length} lines={business.recentPickups.map((pickup) => `${pickup.wasteType} - ${pickup.status}`)} />
              </div>
            </div>
          )) : <EmptyState title="No business accounts" text="Business users will appear here after registration or role assignment." />}
        </div>
      )}
    </AdminPanel>
  );
}

export function AdminJobs() {
  const [data, setData] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const load = () => api.get("/admin/jobs").then(({ data }) => setData(data)).catch(() => setData({ jobs: [], drivers: [] }));
  useEffect(() => { load(); }, []);

  const update = async (jobId, payload) => {
    await api.put(`/admin/jobs/${jobId}`, payload);
    toast.success("Job updated");
    load();
  };

  const remove = async (job) => {
    setPendingDelete(job.id);
    toast((t) => (
      <div className="grid gap-3">
        <p className="font-bold">Delete this pickup request?</p>
        <p className="text-sm text-dark/60">{job.address}</p>
        <div className="flex gap-2">
          <button className="rounded-lg bg-red-600 px-3 py-2 font-bold text-white" onClick={async () => { toast.dismiss(t.id); await api.delete(`/admin/jobs/${job.id}`); toast.success("Job deleted"); setPendingDelete(null); load(); }}>Delete</button>
          <button className="rounded-lg bg-slate-100 px-3 py-2 font-bold" onClick={() => { setPendingDelete(null); toast.dismiss(t.id); }}>Cancel</button>
        </div>
      </div>
    ));
  };

  return (
    <AdminPanel title="Job board" subtitle="Assign drivers and keep pickup requests moving.">
      {!data ? <Skeleton className="h-72" /> : data.jobs.length ? (
        <Table headers={["Customer", "Pickup", "Schedule", "Driver", "Status", "Action"]}>
          {data.jobs.map((job) => (
            <tr key={job.id} className="border-b last:border-0">
              <td className="py-4 font-bold">{job.user?.name}<p className="text-sm font-normal text-dark/50">{job.user?.email}</p></td>
              <td>{job.wasteType}<p className="text-sm text-dark/50">{job.address}</p></td>
              <td>{formatDate(job.scheduledAt)}</td>
              <td>
                <CustomSelect className="min-w-48" value={job.driverId || ""} onChange={(value) => update(job.id, { driverId: value })} options={[{ value: "", label: "Unassigned" }, ...data.drivers.map((driver) => ({ value: driver.id, label: driver.user.name }))]} />
              </td>
              <td>
                <CustomSelect className="min-w-40" value={job.status} onChange={(value) => update(job.id, { status: value })} options={toOptions(pickupStatuses)} />
              </td>
              <td>
                <button className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50" disabled={pendingDelete === job.id} onClick={() => remove(job)}>
                  <Trash2 size={16} /> Delete
                </button>
              </td>
            </tr>
          ))}
        </Table>
      ) : <EmptyState title="No jobs yet" text="Pickup requests will appear here after customers book." />}
    </AdminPanel>
  );
}

export function AdminDrivers() {
  const [drivers, setDrivers] = useState(null);
  const [drafts, setDrafts] = useState({});

  const load = () => api.get("/admin/drivers").then(({ data }) => setDrivers(data.drivers)).catch(() => setDrivers([]));
  useEffect(() => { load(); }, []);

  const toggle = async (driver) => {
    await api.put(`/admin/drivers/${driver.id}`, { available: !driver.available });
    toast.success("Driver availability updated");
    load();
  };

  const saveVehicle = async (driver) => {
    const draft = drafts[driver.id] || {};
    await api.put(`/admin/drivers/${driver.id}`, {
      vehicle: draft.vehicle ?? driver.vehicle ?? "",
      plateNumber: draft.plateNumber ?? driver.plateNumber ?? ""
    });
    toast.success("Driver vehicle updated");
    load();
  };

  return (
    <AdminPanel title="Drivers" subtitle="Monitor driver availability and active workloads.">
      {!drivers ? <Skeleton className="h-60" /> : drivers.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {drivers.map((driver) => (
            <div key={driver.id} className="rounded-lg border border-green-900/10 bg-surface p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-heading text-2xl font-bold">{driver.user.name}</h3>
                  <p className="text-sm text-dark/60">{driver.vehicle || "Vehicle not set"} {driver.plateNumber ? `· ${driver.plateNumber}` : ""}</p>
                </div>
                <StatusBadge status={driver.available ? "AVAILABLE" : "OFFLINE"} />
              </div>
              <p className="mt-5 text-sm text-dark/60">Active jobs</p>
              <p className="font-heading text-3xl font-bold">{driver.pickups?.length || 0}</p>
              <div className="mt-5 grid gap-3">
                <input className="input" value={drafts[driver.id]?.vehicle ?? driver.vehicle ?? ""} onChange={(e) => setDrafts({ ...drafts, [driver.id]: { ...drafts[driver.id], vehicle: e.target.value } })} placeholder="Vehicle e.g. Mini compactor truck" />
                <input className="input" value={drafts[driver.id]?.plateNumber ?? driver.plateNumber ?? ""} onChange={(e) => setDrafts({ ...drafts, [driver.id]: { ...drafts[driver.id], plateNumber: e.target.value } })} placeholder="Plate number e.g. KJA-248RT" />
                <button className="btn-secondary w-full" onClick={() => saveVehicle(driver)}>Save vehicle</button>
                <button className="btn-primary w-full" onClick={() => toggle(driver)}>{driver.available ? "Set offline" : "Set available"}</button>
              </div>
            </div>
          ))}
        </div>
      ) : <EmptyState title="No drivers yet" text="Promote a user to DRIVER from the users screen to create a driver profile." />}
    </AdminPanel>
  );
}

export function AdminZones() {
  const [zones, setZones] = useState(null);

  useEffect(() => {
    api.get("/admin/zones").then(({ data }) => setZones(data.zones)).catch(() => setZones([]));
  }, []);

  return (
    <AdminPanel title="Service zones" subtitle="Operational coverage areas stored in the database.">
      {!zones ? <Skeleton className="h-96" /> : (
        <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
          <div className="panel p-0">
            <MapContainer center={[6.5244, 3.3792]} zoom={10}>
              <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {zones.map((zone) => <Polygon key={zone.id} positions={zone.polygon || []} pathOptions={{ color: "#1B6B3A", fillColor: "#00C897", fillOpacity: 0.22 }} />)}
            </MapContainer>
          </div>
          <div className="grid gap-3">
            {zones.map((zone) => (
              <div key={zone.id} className="rounded-lg bg-white p-4 shadow-sm">
                <h3 className="font-bold">{zone.name}</h3>
                <p className="mt-1 text-sm text-dark/60">{zone.state} · {zone.lgas.join(", ")}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminPanel>
  );
}

export function AdminRevenue() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/admin/revenue").then((res) => setData(res.data.revenue)).catch(() => setData([]));
  }, []);

  const chartData = data?.length ? data : [{ month: "No payments", amount: 0 }];
  const hasRevenue = Boolean(data?.length);

  return (
    <AdminPanel title="Revenue" subtitle="Monthly successful payments tracked from Paystack/webhook records.">
      {!data ? <Skeleton className="h-80" /> : (
        <div className="grid gap-5">
          {!hasRevenue && (
            <div className="rounded-lg border border-amber-200 bg-gradient-to-r from-amber-50 to-white p-6">
              <p className="text-sm font-bold uppercase tracking-widest text-secondary">Awaiting payment data</p>
              <h3 className="mt-2 font-heading text-3xl font-bold">Revenue will appear after a successful Paystack payment</h3>
              <p className="mt-2 max-w-2xl text-dark/60">Your charts are connected to real payment records. Once a pickup payment is marked successful, this page will show monthly totals and growth trends.</p>
            </div>
          )}
          <div className="grid gap-5 xl:grid-cols-2">
          <div className="panel">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-dark/55">Confirmed revenue</p>
                <h3 className="font-heading text-2xl font-bold">Monthly revenue</h3>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-lg bg-primary/10 text-primary"><Banknote /></div>
            </div>
            <div className="h-80 rounded-lg bg-gradient-to-br from-white to-green-50 p-3">
              <ResponsiveContainer>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dbe7dd" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => naira.format(Number(value))} />
                  <Bar dataKey="amount" fill="#1B6B3A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="panel">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-dark/55">Growth signal</p>
                <h3 className="font-heading text-2xl font-bold">Trend line</h3>
              </div>
              <div className="grid h-12 w-12 place-items-center rounded-lg bg-secondary/20 text-secondary"><TrendingUp /></div>
            </div>
            <div className="h-80 rounded-lg bg-gradient-to-br from-white to-amber-50 p-3">
              <ResponsiveContainer>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eadfcb" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => naira.format(Number(value))} />
                  <Line type="monotone" dataKey="amount" stroke="#F4A124" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          </div>
        </div>
      )}
    </AdminPanel>
  );
}

export function AdminComplaints() {
  const [complaints, setComplaints] = useState(null);
  const [reply, setReply] = useState({});

  const load = () => api.get("/admin/complaints").then(({ data }) => setComplaints(data.complaints)).catch(() => setComplaints([]));
  useEffect(() => { load(); }, []);

  const update = async (complaint, payload) => {
    await api.put(`/admin/complaints/${complaint.id}`, payload);
    toast.success("Complaint updated");
    load();
  };

  return (
    <AdminPanel title="Complaints" subtitle="Reply to customers and move issues toward resolution.">
      {!complaints ? <Skeleton className="h-72" /> : complaints.length ? (
        <div className="grid gap-4">
          {complaints.map((complaint) => (
            <div key={complaint.id} className="rounded-lg border border-green-900/10 bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="font-heading text-2xl font-bold">{complaint.subject}</h3>
                  <p className="text-sm text-dark/60">{complaint.user?.name} · {complaint.user?.email}</p>
                </div>
                <CustomSelect className="w-44" value={complaint.status} onChange={(value) => update(complaint, { status: value })} options={toOptions(complaintStatuses)} />
              </div>
              <p className="mt-4 text-dark/70">{complaint.message}</p>
              <div className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
                <input className="input" value={reply[complaint.id] ?? complaint.adminReply ?? ""} onChange={(e) => setReply({ ...reply, [complaint.id]: e.target.value })} placeholder="Admin reply" />
                <button className="btn-primary" onClick={() => update(complaint, { adminReply: reply[complaint.id] ?? complaint.adminReply ?? "", status: "IN_REVIEW" })}>Save reply</button>
              </div>
            </div>
          ))}
        </div>
      ) : <EmptyState title="No complaints" text="Customer complaints will appear here." />}
    </AdminPanel>
  );
}

export function AdminBlog() {
  const [posts, setPosts] = useState(null);
  const [form, setForm] = useState({ title: "", category: "Operations", excerpt: "", content: "", published: true });

  const load = () => api.get("/admin/blog?admin=1").then(({ data }) => setPosts(data.posts)).catch(() => setPosts([]));
  useEffect(() => { load(); }, []);

  const create = async (event) => {
    event.preventDefault();
    await api.post("/admin/blog", form);
    setForm({ title: "", category: "Operations", excerpt: "", content: "", published: true });
    toast.success("Post created");
    load();
  };

  return (
    <AdminPanel title="Blog" subtitle="Publish operational insights for SEO and credibility.">
      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <form onSubmit={create} className="panel grid gap-4">
          <input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Post title" />
          <input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Category" />
          <textarea className="input min-h-24" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="Excerpt" />
          <textarea className="input min-h-40" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Content" />
          <button className="btn-primary">Create post</button>
        </form>
        <div className="panel">
          <h3 className="font-heading text-2xl font-bold">Posts</h3>
          <div className="mt-4 grid gap-3">
            {!posts ? <Skeleton className="h-40" /> : posts.length ? posts.map((post) => (
              <div key={post.id} className="rounded-lg bg-surface p-4">
                <p className="font-bold">{post.title}</p>
                <p className="text-sm text-dark/60">{post.category} · {post.published ? "Published" : "Draft"}</p>
              </div>
            )) : <EmptyState title="No posts yet" text="Create the first WasteWise insight article." />}
          </div>
        </div>
      </div>
    </AdminPanel>
  );
}

export function AdminTable({ endpoint = "users", title = "Users" }) {
  if (endpoint === "users") return <AdminUsers />;
  if (endpoint === "businesses") return <AdminBusinesses />;
  if (endpoint === "jobs") return <AdminJobs />;
  if (endpoint === "drivers") return <AdminDrivers />;
  if (endpoint === "complaints") return <AdminComplaints />;
  if (endpoint === "blog") return <AdminBlog />;
  return <AdminPanel title={title} subtitle="Admin workspace"><EmptyState title="Coming soon" text="This admin module is being prepared." /></AdminPanel>;
}

function BusinessMini({ title, value, lines }) {
  return (
    <div className="rounded-lg bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <h4 className="font-bold">{title}</h4>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-primary">{value}</span>
      </div>
      <div className="mt-3 grid gap-2">
        {lines.length ? lines.slice(0, 4).map((line) => <p key={line} className="text-sm text-dark/60">{line}</p>) : <p className="text-sm text-dark/45">No records yet</p>}
      </div>
    </div>
  );
}

function AdminPanel({ title, subtitle, children }) {
  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Admin operations</p>
        <h2 className="mt-1 font-heading text-4xl font-bold">{title}</h2>
        <p className="mt-2 text-dark/60">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function Table({ headers, children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left">
        <thead><tr className="border-b text-sm text-dark/55">{headers.map((header) => <th key={header} className="py-3">{header}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function StatusBadge({ status }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${tone[status] || "bg-slate-100 text-slate-700"}`}>{String(status || "UNKNOWN").replace("_", " ")}</span>;
}

function EmptyState({ title, text }) {
  return <div className="rounded-lg border border-dashed border-green-900/20 bg-white p-8 text-center"><MapPinned className="mx-auto text-primary" /><h3 className="mt-3 font-heading text-2xl font-bold">{title}</h3><p className="mt-2 text-dark/60">{text}</p></div>;
}

function DashboardSkeleton() {
  return <div className="grid gap-5"><div className="grid gap-5 md:grid-cols-3"><Skeleton className="h-36" /><Skeleton className="h-36" /><Skeleton className="h-36" /></div><Skeleton className="h-72" /></div>;
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(date));
}
