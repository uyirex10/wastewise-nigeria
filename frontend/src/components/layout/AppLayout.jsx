import { Camera, LogOut } from "lucide-react";
import { useRef } from "react";
import toast from "react-hot-toast";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export function AppLayout({ type = "dashboard" }) {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const prefix = type === "admin" ? "/admin" : type === "driver" ? "/driver" : "/dashboard";
  const links = type === "admin"
    ? [["Home", ""], ["Users", "users"], ["Businesses", "businesses"], ["Jobs", "jobs"], ["Drivers", "drivers"], ["Zones", "zones"], ["Revenue", "revenue"], ["Complaints", "complaints"], ["Blog", "blog"]]
    : type === "driver"
      ? [["Home", ""], ["Jobs", "jobs"]]
      : [["Home", ""], ["Book", "book"], ["Pickups", "pickups"], ["Tracking", "tracking"], ["Payments", "payments"], ["Complaints", "complaints"]];
  const finalLinks = user?.role === "BUSINESS" && type === "dashboard"
    ? [["Business", "business"], ...links.slice(1)]
    : links;

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 800 * 1024) {
      toast.error("Choose an image below 800KB for now.");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      await updateProfile({ profileImageUrl: reader.result });
      toast.success("Profile image updated");
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-surface">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-green-900/10 bg-white p-5 lg:block">
        <Link to={prefix} className="font-heading text-2xl font-bold text-primary">WasteWise</Link>
        <div className="mt-5 flex items-center gap-3">
          <button className="group relative grid h-12 w-12 place-items-center overflow-hidden rounded-full bg-primary text-lg font-bold text-white" onClick={() => fileRef.current?.click()} title="Update profile image">
            {user?.profileImageUrl ? <img src={user.profileImageUrl} alt={user.name} className="h-full w-full object-cover" /> : getInitials(user?.name)}
            <span className="absolute inset-0 hidden place-items-center bg-dark/55 group-hover:grid"><Camera size={18} /></span>
          </button>
          <div>
            <p className="font-bold">{user?.name || "Account"}</p>
            <p className="text-sm text-dark/60">{user?.role || type}</p>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={uploadAvatar} />
        </div>
        <nav className="mt-8 grid gap-2">
          {finalLinks.map(([label, path]) => (
            <NavLink key={label} end={path === ""} to={`${prefix}${path ? `/${path}` : ""}`} className={({ isActive }) => `rounded-lg px-4 py-3 font-bold ${isActive ? "bg-primary text-white" : "text-dark/70 hover:bg-green-50"}`}>
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-green-900/10 bg-white/90 backdrop-blur">
          <div className="flex min-h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-primary">{type}</p>
              <h1 className="font-heading text-2xl font-bold">Welcome back</h1>
            </div>
            <button className="btn-primary px-4 py-2" onClick={async () => { await logout(); navigate("/login"); }}>
              <LogOut size={18} /> Logout
            </button>
          </div>
          <nav className="flex gap-2 overflow-x-auto px-4 pb-4 lg:hidden">
            {finalLinks.map(([label, path]) => <Link key={label} to={`${prefix}${path ? `/${path}` : ""}`} className="rounded-lg bg-white px-3 py-2 text-sm font-bold shadow-sm">{label}</Link>)}
          </nav>
        </header>
        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function getInitials(name = "User") {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "U";
}
