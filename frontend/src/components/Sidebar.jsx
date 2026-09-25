import { NavLink } from 'react-router-dom';
import { FaBrain, FaHelmetSafety } from 'react-icons/fa6';
import {
  HiOutlineViewGrid,
  HiOutlineChatAlt2,
  HiOutlineShare,
  HiOutlineCog,
  HiOutlineClipboardCheck,
  HiOutlineExclamation,
  HiOutlineLink,
  HiOutlineX,
  HiOutlineChartBar,
  HiOutlineCamera,
  HiOutlineMap,
  HiOutlineDocumentText
} from 'react-icons/hi';

const groups = [
  {
    title: 'MINING INTELLIGENCE (SIH 2026)',
    items: [
      { to: '/dashboard', label: 'Command Dashboard', icon: HiOutlineViewGrid, end: true },
      { to: '/upload', label: 'Document Ingestion & OCR', icon: HiOutlineDocumentText },
      { to: '/reports', label: 'Report Generator', icon: HiOutlineDocumentText },
      { to: '/topics', label: 'Topics & Word Cloud', icon: HiOutlineChartBar },
      { to: '/chat', label: 'Grounded Inquiry', icon: HiOutlineChatAlt2 },
      { to: '/metrics', label: 'SIH KPI & Metrics', icon: HiOutlineClipboardCheck }
    ]
  },
  {
    title: 'GEOLOGICAL KNOWLEDGE & ASSETS',
    items: [
      { to: '/graph', label: 'Knowledge Graph', icon: HiOutlineShare },
      { to: '/equipment', label: 'HEMM & Equipment', icon: HiOutlineCog },
      { to: '/plant-twin', label: 'Mine Operations Twin', icon: HiOutlineMap }
    ]
  },
  {
    title: 'STATUTORY AUDIT & COMPLIANCE',
    items: [
      { to: '/compliance', label: 'Statutory Compliance', icon: HiOutlineClipboardCheck },
      { to: '/blockchain', label: 'Cryptographic Audit', icon: HiOutlineLink },
      { to: '/incidents', label: 'Safety Investigation', icon: HiOutlineExclamation },
      { to: '/vision', label: 'Mine Plan Vision', icon: HiOutlineCamera }
    ]
  }
];

export default function Sidebar({ mobileOpen, onClose }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all ${isActive
      ? 'bg-emerald-500/10 text-emerald-700 shadow-sm font-semibold'
      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
    }`;

  return (
    <>
      <aside className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 flex-col overflow-y-auto border-r border-zinc-200 bg-white p-4 transition-transform duration-200 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <button type="button" className="absolute right-3 top-3 rounded-xl p-1.5 text-zinc-500 hover:bg-zinc-100 lg:hidden" onClick={onClose} aria-label="Close menu">
          <HiOutlineX className="text-xl" />
        </button>

        <div className="mb-5 flex items-center gap-3 rounded-2xl bg-zinc-50 border border-zinc-200/80 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-700 to-emerald-500 text-white shadow-sm font-bold text-sm">
            GM
          </div>
          <div className="overflow-hidden">
            <h1 className="text-sm font-bold tracking-tight text-zinc-900 leading-none">GeoMineIQ</h1>
            <p className="text-[10px] text-zinc-500 font-medium tracking-tight mt-1 truncate">CMPDI / Coal India Limited</p>
          </div>
        </div>

        <div className="space-y-5">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-zinc-400">{group.title}</p>
              <nav className="flex flex-col gap-1">
                {group.items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink key={to} to={to} end={end} className={linkClass} onClick={onClose}>
                    <Icon className="shrink-0 text-lg" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}
