export default function PagePlaceholder({ title, description }) {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold text-zinc-900 sm:text-3xl">{title}</h1>
      <p className="mt-2 text-zinc-600">{description}</p>
      <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-8 text-center shadow-sm">
        <p className="text-zinc-600">This module is coming soon.</p>
      </div>
    </div>
  );
}
