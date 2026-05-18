import { CheckCircle2, Clock, MapPin, Navigation, PackageCheck, Route } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { Skeleton } from "../../components/ui/Skeleton";
import { api } from "../../services/api";

export function DriverHome() {
  const { jobs, loading, completeJob } = useDriverJobs();
  const activeJobs = useMemo(() => jobs.filter((job) => !["COMPLETED", "CANCELLED"].includes(job.status)), [jobs]);
  const nextJob = activeJobs[0];

  useDriverLocationShare();

  if (loading) return <Skeleton className="h-56" />;

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 md:grid-cols-3">
        <Metric title="Active jobs" value={activeJobs.length} icon={Route} />
        <Metric title="Completed today" value={jobs.filter((job) => job.status === "COMPLETED").length} icon={PackageCheck} />
        <Metric title="Location sharing" value="On" icon={Navigation} />
      </div>

      <div className="panel">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Next assignment</p>
        {nextJob ? (
          <div className="mt-4 flex flex-col justify-between gap-4 rounded-lg bg-surface p-5 md:flex-row md:items-center">
            <div>
              <h2 className="font-heading text-3xl font-bold">{nextJob.wasteType}</h2>
              <p className="mt-2 flex items-center gap-2 text-dark/65"><MapPin size={18} className="text-primary" /> {nextJob.address}</p>
              <p className="mt-1 flex items-center gap-2 text-dark/55"><Clock size={18} /> {formatDate(nextJob.scheduledAt)}</p>
            </div>
            <button className="btn-primary" onClick={() => completeJob(nextJob.id)}>Mark complete</button>
          </div>
        ) : (
          <Empty title="No active job" text="Assigned jobs will appear here as soon as admin dispatches them." />
        )}
      </div>
    </div>
  );
}

export function DriverJobs() {
  const { jobs, loading, completeJob } = useDriverJobs();
  useDriverLocationShare();

  if (loading) return <Skeleton className="h-56" />;

  return (
    <div className="grid gap-4">
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Driver portal</p>
        <h2 className="mt-1 font-heading text-4xl font-bold">Assigned jobs</h2>
        <p className="mt-2 text-dark/60">Update pickup progress as you complete assigned routes.</p>
      </div>
      {jobs.length ? jobs.map((job) => (
        <div key={job.id} className="panel flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h3 className="font-heading text-2xl font-bold">{job.wasteType}</h3>
              <Status status={job.status} />
            </div>
            <p className="mt-2 text-dark/65">{job.address} · {formatDate(job.scheduledAt)}</p>
            <p className="mt-1 text-sm text-dark/50">Customer: {job.user?.name || "Resident"} · {job.user?.phone || "No phone"}</p>
          </div>
          {job.status === "COMPLETED" ? (
            <div className="flex items-center gap-2 font-bold text-emerald-700"><CheckCircle2 size={20} /> Completed</div>
          ) : (
            <button className="btn-primary" onClick={() => completeJob(job.id)}>Mark complete</button>
          )}
        </div>
      )) : <Empty title="No jobs assigned" text="Ask admin to assign a pickup to this driver account." />}
    </div>
  );
}

function useDriverJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data } = await api.get("/driver/jobs");
      setJobs(data.jobs);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const completeJob = async (jobId) => {
    await api.put(`/driver/jobs/${jobId}`, { status: "COMPLETED" });
    toast.success("Job marked complete");
    await load();
  };

  return { jobs, loading, completeJob };
}

function useDriverLocationShare() {
  useEffect(() => {
    const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000");
    const share = () => {
      navigator.geolocation?.getCurrentPosition((pos) => {
        const payload = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        api.post("/driver/location", payload).catch(() => {});
        socket.emit("driver-location", payload);
      });
    };
    share();
    const timer = setInterval(share, 5000);
    return () => { clearInterval(timer); socket.disconnect(); };
  }, []);
}

function Metric({ title, value, icon: Icon }) {
  return <div className="panel"><Icon className="text-primary" /><p className="mt-4 text-sm font-bold text-dark/55">{title}</p><h3 className="font-heading text-3xl font-bold">{value}</h3></div>;
}

function Status({ status }) {
  const tone = status === "COMPLETED" ? "bg-emerald-100 text-emerald-800" : status === "EN_ROUTE" ? "bg-indigo-100 text-indigo-800" : "bg-amber-100 text-amber-800";
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${tone}`}>{status}</span>;
}

function Empty({ title, text }) {
  return <div className="panel text-center"><h3 className="font-heading text-2xl font-bold">{title}</h3><p className="mt-2 text-dark/60">{text}</p></div>;
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(date));
}
