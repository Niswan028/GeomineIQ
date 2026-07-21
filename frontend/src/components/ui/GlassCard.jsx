export default function GlassCard({ children, className = '' }) {
  return (
    <div className={`rounded-[1.75rem] border border-slate-800/80 bg-slate-900/70 p-6 shadow-[0_24px_90px_rgba(0,0,0,0.35)] ${className}`}>
      {children}
    </div>
  );
}
