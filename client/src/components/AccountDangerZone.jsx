import { useState } from "react";
import toast from "react-hot-toast";
import { AlertTriangle, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { deleteAccount, logout } from "../features/auth/authSlice";

export const AccountDangerZone = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [deleting, setDeleting] = useState(false);

  const close = () => { if (!deleting) { setOpen(false); setConfirmation(""); } };
  const remove = async () => {
    if (confirmation !== "DELETE") return;
    setDeleting(true);
    try {
      await dispatch(deleteAccount()).unwrap();
      dispatch(logout());
      toast.success("Your account has been deleted");
      navigate("/", { replace: true });
    } catch (error) {
      toast.error(error?.message || "We could not delete your account");
    } finally {
      setDeleting(false);
    }
  };

  return <>
    <section className="mx-auto max-w-3xl rounded-2xl border border-coral/30 bg-coral/5 p-5 sm:p-7">
      <div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-coral/15 text-coral"><AlertTriangle size={19} /></div><div><h2 className="text-xl font-bold text-coral">Danger Zone</h2><p className="mt-2 text-sm leading-6 text-slate-400">Permanently delete your account and personal data. Shared projects are protected and must be transferred or removed before deletion.</p><button type="button" onClick={() => setOpen(true)} className="mt-5 inline-flex items-center gap-2 rounded-lg border border-coral/50 bg-coral/10 px-4 py-2.5 text-sm font-semibold text-coral transition hover:bg-coral/20"><Trash2 size={16} /> Delete account</button></div></div>
    </section>
    {open && <div className="fixed inset-0 z-[60] grid place-items-center bg-ink/70 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}><div className="w-full max-w-md rounded-2xl border border-white/10 bg-panel p-6 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="delete-account-title"><div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-coral/15 text-coral"><AlertTriangle size={19} /></div><div><h2 id="delete-account-title" className="text-xl font-bold text-white">Delete your account?</h2><p className="mt-3 text-sm leading-6 text-slate-300">This is permanent. Your profile, credentials, memberships, messages, notifications, and other personal records will be removed. Shared projects will not be deleted.</p></div></div><label className="mt-5 block text-sm text-slate-300">Type <span className="font-bold text-white">DELETE</span> to confirm<input autoFocus className="input mt-2" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="DELETE" /></label><div className="mt-6 flex justify-end gap-3"><button type="button" disabled={deleting} onClick={close} className="btn-ghost">Cancel</button><button type="button" disabled={deleting || confirmation !== "DELETE"} onClick={remove} className="inline-flex items-center justify-center gap-2 rounded-lg bg-coral px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-coral/90 disabled:cursor-not-allowed disabled:opacity-50">{deleting ? "Deleting…" : "Delete permanently"}</button></div></div></div>}
  </>;
};
