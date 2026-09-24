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
    title: 'MINING INTELLIGENCE (SIH)',
    items: [
      { to: '/reports', label: 'Report Generator', icon: HiOutlineDocumentText },
      { to: '/topics', label: 'Topics & Word Cloud', icon: HiOutlineChartBar },
      { to: '/chat', label: 'Grounded Inquiry', icon: HiOutlineChatAlt2 },
      { to: '/metrics', label: 'SIH KPI & Metrics', icon: HiOutlineClipboardCheck }
    ]
  },
  {
    title: 'INTELLIGENCE',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: HiOutlineViewGrid, end: true },
      { to: '/chat', label: 'Copilot', icon: HiOutlineChatAlt2 },
      { to: '/graph', label: 'Knowledge Graph', icon: HiOutlineShare }
    ]
  },
  {
    title: 'ASSETS',
    items: [
      { to: '/equipment', label: 'Equipment Intelligence', icon: HiOutlineCog },
      { to: '/plant-twin', label: 'Plant Intelligence', icon: HiOutlineMap }
    ]
  },
  {
    title: 'OPERATIONS',
    items: [
      { to: '/incidents', label: 'Investigation', icon: HiOutlineExclamation },
      { to: '/compliance', label: 'Compliance', icon: HiOutlineClipboardCheck },
      { to: '/blockchain', label: 'Audit', icon: HiOutlineLink },
      { to: '/metrics', label: 'Metrics', icon: HiOutlineChartBar },
      { to: '/vision', label: 'Vision', icon: HiOutlineCamera },
      { to: '/upload', label: 'Documents', icon: HiOutlineDocumentText }
    ]
  }
];

export default function Sidebar({ mobileOpen, onClose }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all ${isActive
      ? 'bg-emerald-500/10 text-emerald-700 shadow-sm'
      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
    }`;

  return (
    <>
      <aside className={`fixed inset-y-0 left-0 z-50 flex h-screen w-72 flex-col overflow-y-auto border-r border-zinc-200 bg-white p-4 transition-transform duration-200 lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <button type="button" className="absolute right-3 top-3 rounded-xl p-1.5 text-zinc-500 hover:bg-zinc-100 lg:hidden" onClick={onClose} aria-label="Close menu">
          <HiOutlineX className="text-xl" />
        </button>

        <div className="mb-4 flex h-[40px] items-center rounded-xl px-1 py-2">
          <h1 className="text-[13px] font-semibold tracking-tight text-zinc-900">PlantIQ</h1>
        </div>

        <div className="space-y-5">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-zinc-400">{group.title}</p>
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
