import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { register, resendRegistrationOtp, verifyRegistrationOtp } from "../features/auth/authSlice";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const namePattern = /^[A-Za-z]+(?:[ '-][A-Za-z]+)*$/;
const FieldError = ({ children }) => children && <p className="mt-1 text-sm text-coral" role="alert">{children}</p>;

const validate = (form) => {
  const errors = {};
  const name = form.name.trim();
  const email = form.email.trim();
  if (!name) errors.name = "Name is required.";
  else if (name.length < 2) errors.name = "Name must be at least 2 characters.";
  else if (!namePattern.test(name)) errors.name = "Use letters, spaces, hyphens, or apostrophes only.";
  if (!email) errors.email = "Email is required.";
  else if (!emailPattern.test(email)) errors.email = "Enter a valid email address.";
  if (form.password.length < 8) errors.password = "Password must be at least 8 characters.";
  if (form.skills.length > 500) errors.skills = "Skills must be 500 characters or fewer.";
  return errors;
};

export const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector((state) => state.auth.loading);
  const [form, setForm] = useState({ name: "", email: "", password: "", skills: "" });
  const [errors, setErrors] = useState({});
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("form");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!cooldown) return undefined;
    const timer = setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const update = (field, value) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    setErrors((current) => ({ ...current, [field]: validate(nextForm)[field] }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length || loading) return;
    const skills = form.skills.split(",").map((skill) => skill.trim()).filter(Boolean);
    try {
      await dispatch(register({ ...form, name: form.name.trim(), email: form.email.trim().toLowerCase(), skills })).unwrap();
      setStep("verify"); setCooldown(45); toast.success("Verification code sent");
    } catch (error) { toast.error(error.message || "Registration failed"); }
  };

  const verify = async (event) => {
    event.preventDefault();
    if (loading || otp.length !== 6) return;
    try { await dispatch(verifyRegistrationOtp({ email: form.email.trim().toLowerCase(), otp })).unwrap(); toast.success("Email verified. You can now sign in."); navigate("/login"); }
    catch (error) { toast.error(error.message || "Invalid verification code"); }
  };

  const resend = async () => {
    if (cooldown || loading) return;
    try { await dispatch(resendRegistrationOtp({ email: form.email.trim().toLowerCase() })).unwrap(); setCooldown(45); toast.success("A new code is on its way"); }
    catch (error) { toast.error(error.message || "Unable to send verification email"); }
  };

  return <main className="section grid min-h-[calc(100vh-10rem)] place-items-center py-12"><div className="glass w-full max-w-xl rounded-2xl p-6 sm:p-8">
    {step === "form" ? <form onSubmit={submit} noValidate>
      <p className="text-sm font-semibold text-mint">BuildTogether / Join</p><h1 className="mt-2 text-3xl font-bold text-white">Create your builder profile</h1><p className="mt-2 text-sm text-slate-400">Your skills help projects and teammates find you.</p>
      <div className="mt-6 grid gap-4">
        <div><label className="sr-only" htmlFor="register-name">Name</label><input id="register-name" required className="input" placeholder="Name" value={form.name} onChange={(e) => update("name", e.target.value)} aria-invalid={Boolean(errors.name)} /><FieldError>{errors.name}</FieldError></div>
        <div><label className="sr-only" htmlFor="register-email">Email</label><input id="register-email" required className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} aria-invalid={Boolean(errors.email)} /><FieldError>{errors.email}</FieldError></div>
        <div><label className="sr-only" htmlFor="register-password">Password</label><input id="register-password" required minLength="8" className="input" placeholder="Password (8+ characters)" type="password" value={form.password} onChange={(e) => update("password", e.target.value)} aria-invalid={Boolean(errors.password)} /><FieldError>{errors.password}</FieldError></div>
        <div><label htmlFor="register-skills" className="mb-2 block text-sm font-medium text-slate-300">Your Skills</label><textarea id="register-skills" rows="4" maxLength="500" className="input resize-y" placeholder="Enter your skills, separated by commas (e.g., Java, React, Node.js, MongoDB, Docker)" value={form.skills} onChange={(e) => update("skills", e.target.value)} aria-invalid={Boolean(errors.skills)} /><div className="mt-1 flex justify-between text-xs text-slate-500"><FieldError>{errors.skills}</FieldError><span className="ml-auto">{form.skills.length}/500</span></div></div>
      </div><button className="btn-primary mt-6 w-full" disabled={loading}>{loading ? "Sending code..." : "Continue with email verification"}</button><p className="mt-5 text-center text-sm text-slate-400">Already registered? <Link to="/login" className="text-white">Sign in</Link></p>
    </form> : <form onSubmit={verify}>
      <p className="text-sm font-semibold text-mint">Step 2 of 2 / Verify email</p><h1 className="mt-2 text-3xl font-bold text-white">Verify Your Email</h1><p className="mt-2 text-sm leading-6 text-slate-400">We sent a six-digit code to <span className="text-slate-200">{form.email}</span>. It expires in 10 minutes.</p><input required inputMode="numeric" pattern="[0-9]{6}" maxLength="6" autoFocus className="input mt-6 text-center text-2xl tracking-[.5em]" placeholder="000000" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} aria-label="Six digit verification code" /><button className="btn-primary mt-5 w-full" disabled={loading || otp.length !== 6}>{loading ? "Verifying..." : "Verify email"}</button><div className="mt-5 flex items-center justify-between text-sm"><button type="button" className="text-slate-400 hover:text-white" onClick={() => setStep("form")}>← Edit details</button><button type="button" disabled={cooldown > 0 || loading} onClick={resend} className="text-violet-200 disabled:text-slate-600">{cooldown ? `Resend in ${cooldown}s` : "Resend OTP"}</button></div>
    </form>}
  </div></main>;
};
