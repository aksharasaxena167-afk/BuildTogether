export const EmptyState = ({ title, description, action }) => (
  <div className="rounded-xl border border-dashed border-white/15 bg-white/[0.04] p-8 text-center">
    <h3 className="text-lg font-semibold text-white">{title}</h3>
    <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">{description}</p>
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);
