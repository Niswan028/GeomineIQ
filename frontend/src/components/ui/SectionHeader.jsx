export default function SectionHeader({ label, title, description, badge, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {label && <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">{label}</p>}
        {title && <h2 className="mt-2 text-3xl font-semibold text-white sm:text-4xl">{title}</h2>}
        {description && <p className="mt-2 text-slate-400 max-w-3xl">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      {badge && !actions && (
        <div className="rounded-full border border-slate-700/80 bg-slate-900/70 px-4 py-2 text-sm text-slate-300">
          {badge}
        </div>
      )}
    </div>
  );
}
