import { AnimatePresence, motion } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { PublicLayout } from "./components/layout/PublicLayout";
import { AdminHome, AdminRevenue, AdminTable, AdminZones } from "./pages/admin/AdminPages";
import { ForgotPassword, Login, Register, ResetPassword, VerifyEmail } from "./pages/auth/AuthPages";
import { BusinessHome } from "./pages/business/BusinessPages";
import { BookPickup, Complaints, DashboardHome, Payments, Pickups, Tracking } from "./pages/dashboard/DashboardPages";
import { DriverHome, DriverJobs } from "./pages/driver/DriverPages";
import { NotFound } from "./pages/NotFound";
import { About, Blog, Contact, FAQ, Pricing, Services } from "./pages/public/StaticPages";
import { Landing } from "./pages/public/Landing";

function PageTransition({ children }) {
  return <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>{children}</motion.div>;
}

export default function App() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <Routes location={location}>
          <Route element={<PublicLayout />}>
            <Route index element={<Landing />} />
            <Route path="about" element={<About />} />
            <Route path="services" element={<Services />} />
            <Route path="pricing" element={<Pricing />} />
            <Route path="blog" element={<Blog />} />
            <Route path="contact" element={<Contact />} />
            <Route path="faq" element={<FAQ />} />
          </Route>

          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password/:token" element={<ResetPassword />} />
          <Route path="verify-email/:token" element={<VerifyEmail />} />

          <Route element={<ProtectedRoute roles={["RESIDENT", "BUSINESS", "ADMIN"]} />}>
            <Route path="dashboard" element={<AppLayout type="dashboard" />}>
              <Route index element={<DashboardHome />} />
              <Route path="business" element={<BusinessHome />} />
              <Route path="book" element={<BookPickup />} />
              <Route path="pickups" element={<Pickups />} />
              <Route path="tracking" element={<Tracking />} />
              <Route path="payments" element={<Payments />} />
              <Route path="complaints" element={<Complaints />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={["DRIVER", "ADMIN"]} />}>
            <Route path="driver" element={<AppLayout type="driver" />}>
              <Route index element={<DriverHome />} />
              <Route path="jobs" element={<DriverJobs />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
            <Route path="admin" element={<AppLayout type="admin" />}>
              <Route index element={<AdminHome />} />
              <Route path="users" element={<AdminTable endpoint="users" title="Users" />} />
              <Route path="businesses" element={<AdminTable endpoint="businesses" title="Businesses" />} />
              <Route path="jobs" element={<AdminTable endpoint="jobs" title="Jobs" />} />
              <Route path="drivers" element={<AdminTable endpoint="drivers" title="Drivers" />} />
              <Route path="zones" element={<AdminZones />} />
              <Route path="revenue" element={<AdminRevenue />} />
              <Route path="complaints" element={<AdminTable endpoint="complaints" title="Complaints" />} />
              <Route path="blog" element={<AdminTable endpoint="blog" title="Blog posts" />} />
              <Route path="log" element={<AdminTable endpoint="blog" title="Blog posts" />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </PageTransition>
    </AnimatePresence>
  );
}
