import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../../context/AuthContext";
import { CustomSelect, toOptions } from "../../components/ui/CustomSelect";
import { nigerianStates, stateOptions } from "../../data/nigeria";
import { api } from "../../services/api";
import { Eye, EyeOff } from "lucide-react";

const loginSchema = z.object({ identifier: z.string().min(3), password: z.string().min(8) });
const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  password: z.string().min(8),
  state: z.string().min(1),
  lga: z.string().min(1)
});

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [verificationLink, setVerificationLink] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema) });
  const onSubmit = async (values) => {
    try {
      const user = await login(values);
      toast.success("Welcome back");
      navigate(user.role === "ADMIN" ? "/admin" : user.role === "DRIVER" ? "/driver" : "/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid login details");
    }
  };
  const resend = async () => {
    if (!identifier.includes("@")) {
      toast.error("Enter your email first");
      return;
    }
    const { data } = await api.post("/auth/resend-verification", { email: identifier });
    setVerificationLink(data.verificationPreviewUrl || "");
    toast.success(data.message || "Verification processed");
  };
  return <AuthShell title="Login"><form onSubmit={handleSubmit(onSubmit)} className="grid gap-4"><input className="input" placeholder="Email or phone" {...register("identifier", { onChange: (event) => setIdentifier(event.target.value) })} /><Error msg={errors.identifier?.message} /><div className="relative"><input type={showPassword ? "text" : "password"} className="input pr-12" placeholder="Password" {...register("password")} /><button type="button" className="absolute right-3 top-3 text-primary" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={22} /> : <Eye size={22} />}</button></div><Error msg={errors.password?.message} /><button className="btn-primary">Login</button><button type="button" onClick={resend} className="font-bold text-primary text-left">Resend verification email</button><Link className="font-bold text-primary" to="/forgot-password">Forgot password?</Link></form>{verificationLink && <div className="panel mt-5"><p className="font-bold text-primary">For local development, open this verification link on this computer.</p><a className="btn-secondary mt-4 w-full" href={verificationLink}>Open verification link</a></div>}</AuthShell>;
}

export function Register() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState("RESIDENT");
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({ resolver: zodResolver(registerSchema) });
  const state = watch("state");
  const lga = watch("lga");
  const [verificationLink, setVerificationLink] = useState("");
  const onSubmit = async (values) => {
    try {
      const result = await signUp({ ...values, role });
      setVerificationLink(result.verificationPreviewUrl || "");
      toast.success(result.message || "Account created");
      setStep(3);
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    }
  };
  return <AuthShell title="Create your account">
    {step === 1 && <div className="grid gap-3">{["RESIDENT", "BUSINESS", "DRIVER"].map((item) => <button key={item} onClick={() => { setRole(item); setStep(2); }} className={`panel text-left font-heading text-2xl font-bold ${role === item ? "ring-2 ring-primary" : ""}`}>{item}</button>)}</div>}
    {step === 2 && <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4"><input className="input" placeholder="Full name / business name" {...register("name")} /><Error msg={errors.name?.message} /><input className="input" placeholder="Email" {...register("email")} /><input className="input" placeholder="Phone" {...register("phone")} /><input type="password" className="input" placeholder="Password" {...register("password")} /><input type="hidden" {...register("state")} /><input type="hidden" {...register("lga")} /><CustomSelect value={state || ""} placeholder="State" onChange={(value) => { setValue("state", value, { shouldValidate: true }); setValue("lga", nigerianStates[value]?.[0] || "", { shouldValidate: true }); }} options={toOptions(stateOptions)} /><CustomSelect value={lga || ""} placeholder="LGA" onChange={(value) => setValue("lga", value, { shouldValidate: true })} options={toOptions(nigerianStates[state] || [])} /><button className="btn-primary">Verify email and continue</button></form>}
    {step === 3 && <div className="panel"><h2 className="font-heading text-2xl font-bold">Check your email</h2><p className="mt-2 text-dark/65">Open the verification link we sent, then log in to your WasteWise workspace.</p>{verificationLink && <a className="btn-secondary mt-5 w-full" href={verificationLink}>Open development verification link</a>}<Link className="btn-primary mt-3 w-full" to="/login">Go to login</Link></div>}
  </AuthShell>;
}

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [resetLink, setResetLink] = useState("");
  const [status, setStatus] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    const { data } = await api.post("/auth/forgot-password", { email });
    setResetLink(data.resetPreviewUrl || "");
    setStatus(data.emailSent ? "Check your inbox for the reset link." : data.resetPreviewUrl ? "Email delivery is not working yet. Use the development reset link below." : "If the account exists, reset instructions have been processed.");
    toast.success(data.emailSent ? "Reset email sent" : "Reset instructions processed");
  };
  return <AuthShell title="Reset password"><form onSubmit={submit} className="grid gap-4"><input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" /><button className="btn-primary">Send reset link</button></form>{status && <div className="panel mt-5"><p className="font-bold text-primary">{status}</p>{resetLink && <a className="btn-secondary mt-4 w-full" href={resetLink}>Open development reset link</a>}</div>}</AuthShell>;
}

export function VerifyEmail() {
  const { token } = useParams();
  const { verifyEmail } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState("Verifying your account...");

  useEffect(() => {
    verifyEmail(token)
      .then((user) => {
        setStatus("Email verified. Redirecting...");
        setTimeout(() => navigate(user.role === "DRIVER" ? "/driver" : user.role === "ADMIN" ? "/admin" : "/dashboard"), 600);
      })
      .catch((error) => setStatus(error.response?.data?.message || "Verification failed"));
  }, [navigate, token, verifyEmail]);

  return <AuthShell title="Email verification"><div className="panel"><p className="font-bold text-primary">{status}</p></div></AuthShell>;
}

export function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    await api.post("/auth/reset-password", { token, password });
    toast.success("Password reset successful");
  };
  return <AuthShell title="Choose a new password"><form onSubmit={submit} className="grid gap-4"><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="New password" /><button className="btn-primary">Update password</button></form></AuthShell>;
}

function AuthShell({ title, children }) {
  return <main className="grid min-h-screen place-items-center bg-surface p-4"><motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-xl panel"><Link to="/" className="font-heading text-2xl font-bold text-primary">WasteWise Nigeria</Link><h1 className="mt-6 font-heading text-4xl font-bold">{title}</h1><div className="mt-6">{children}</div></motion.div></main>;
}

function Error({ msg }) {
  return msg ? <p className="text-sm font-bold text-red-600">{msg}</p> : null;
}
