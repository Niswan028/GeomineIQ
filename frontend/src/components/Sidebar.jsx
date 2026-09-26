import { NavLink } from 'react-router-dom';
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
  HiOutlineDocumentText,
  HiOutlineSparkles,
  HiOutlineShieldCheck
} from 'react-icons/hi';

const groups = [
  {
    title: 'SIH 2026 CORE MODULES',
    items: [
      { to: '/dashboard', label: 'Command Dashboard', icon: HiOutlineViewGrid, end: true, badge: 'Live' },
      { to: '/upload', label: 'Document Ingestion & OCR', icon: HiOutlineDocumentText, badge: 'Dual OCR' },
      { to: '/reports', label: 'Report Generator', icon: HiOutlineDocumentText, badge: 'SHA-256' },
      { to: '/topics', label: 'Topics & Word Cloud', icon: HiOutlineChartBar, badge: 'BERTopic' },
      { to: '/chat', label: 'Grounded Inquiry & Voice', icon: HiOutlineChatAlt2, badge: 'Indic' },
      { to: '/metrics', label: 'SIH KPI & Metrics', icon: HiOutlineClipboardCheck, badge: '96.7%' }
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
    `group flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium transition-all ${
      isActive
        ? 'bg-emerald-50 text-emerald-800 font-semibold shadow-xs border border-emerald-200/70'
        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
    }`;

  return (
    <>
      <aside className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 flex-col overflow-y-auto border-r border-slate-200/90 bg-white p-4 transition-transform duration-200 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <button
          type="button"
          className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          onClick={onClose}
          aria-label="Close menu"
        >
          <HiOutlineX className="text-xl" />
        </button>

        {/* Executive Government Brand Header */}
        <div className="mb-4 rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 via-white to-slate-50 p-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-800 via-emerald-700 to-teal-600 text-white shadow-md shadow-emerald-900/10">
              <span className="font-extrabold text-sm tracking-wider">GM</span>
              <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-amber-400 ring-2 ring-white text-[7px] font-black text-amber-950">
                ★
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
                  GeoMine<span className="text-emerald-600">IQ</span>
                </span>
                <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800 border border-emerald-200/60 uppercase">
                  SIH'26
                </span>
              </div>
              <p className="text-[10px] font-semibold text-slate-500 tracking-tight truncate mt-0.5">
                CMPDI • Coal India Limited
              </p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[10px] text-slate-500">
            <span className="flex items-center gap-1 font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Sovereign Air-Gapped
            </span>
            <span className="font-mono text-slate-400">Gov of India</span>
          </div>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 space-y-4">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {group.title}
              </p>
              <nav className="flex flex-col gap-0.5">
                {group.items.map(({ to, label, icon: Icon, end, badge }) => (
                  <NavLink key={to} to={to} end={end} className={linkClass} onClick={onClose}>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="shrink-0 text-base text-slate-400 group-hover:text-slate-600 group-[.font-semibold]:text-emerald-700" />
                      <span className="truncate">{label}</span>
                    </div>
                    {badge && (
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.2 text-[9px] font-medium text-slate-500 group-[.font-semibold]:bg-emerald-100 group-[.font-semibold]:text-emerald-800 border border-transparent group-[.font-semibold]:border-emerald-200/60">
                        {badge}
                      </span>
                    )}
                  </NavLink>
                ))}
              </nav>
            </div>
          ))}
        </div>

        {/* SIH Status Footer Badge */}
        <div className="mt-auto border-t border-slate-200/80 pt-3">
          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5 text-center">
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-800">
              <HiOutlineShieldCheck className="text-emerald-600 text-sm" />
              <span>Ministry of Coal • SIH 2026</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-0.5">Problem: Automated Mining Dossier</p>
          </div>
        </div>
      </aside>
    </>
  );
}
