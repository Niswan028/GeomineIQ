const VARIANT_CLASSES = {
  primary: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400',
  secondary: 'border border-slate-700 bg-slate-900 text-slate-200 hover:border-emerald-400 hover:text-white',
  danger: 'bg-red-500 text-white hover:bg-red-400'
};

export default function Button({ children, type = 'button', variant = 'primary', className = '', ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
