const VARIANT_CLASSES = {
  primary: 'bg-[#1E3A5F] text-white hover:bg-[#152B47]',
  secondary: 'border border-zinc-200 bg-white text-zinc-700 hover:border-slate-300 hover:text-[#1E3A5F]',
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
