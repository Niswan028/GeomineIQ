export default function PageHeader({ label, title, description, badge, actions, className = '' }) {
  return (
    <div className={`mb-8 ${className}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {label && <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">{label}</p>}
          {title && <h1 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">{title}</h1>}
          {description && <p className="mt-3 max-w-3xl text-slate-400">{description}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {badge && <div className="rounded-full border border-slate-700/80 bg-slate-900/70 px-4 py-2 text-sm text-slate-300">{badge}</div>}
          {actions}
        </div>
      </div>
    </div>
  );
}
