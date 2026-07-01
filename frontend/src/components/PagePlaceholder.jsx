export default function PagePlaceholder({ title, description }) {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold text-white sm:text-3xl">{title}</h1>
      <p className="mt-2 text-slate-400">{description}</p>
      <div className="mt-8 rounded-xl border border-slate-700/60 bg-slate-800/40 p-8 text-center">
        <p className="text-slate-500">This module is coming soon.</p>
      </div>
    </div>
  );
}
