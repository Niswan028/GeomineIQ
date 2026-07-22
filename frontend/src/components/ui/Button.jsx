const VARIANT_CLASSES = {
  primary: 'bg-emerald-600 text-white hover:bg-emerald-500',
  secondary: 'border border-zinc-200 bg-white text-zinc-700 hover:border-emerald-300 hover:text-emerald-700',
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
