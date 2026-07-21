import { NavLink } from 'react-router-dom';
import { FaBrain, FaHelmetSafety } from 'react-icons/fa6';
import {
  HiOutlineViewGrid,
  HiOutlineUpload,
  HiOutlineChatAlt2,
  HiOutlineShare,
  HiOutlineCog,
  HiOutlineClipboardCheck,
  HiOutlineExclamation,
  HiOutlineLink,
  HiOutlineX,
  HiOutlineChartBar,
  HiOutlineCamera,
  HiOutlineMap
} from 'react-icons/hi';

const navItems = [
  { to: '/', label: 'Dashboard', icon: HiOutlineViewGrid, end: true },
  { to: '/upload', label: 'Upload', icon: HiOutlineUpload },
  { to: '/chat', label: 'Industrial Copilot', icon: HiOutlineChatAlt2 },
  { to: '/graph', label: 'Knowledge Graph', icon: HiOutlineShare },
  { to: '/metrics', label: 'AI Metrics', icon: HiOutlineChartBar },
  { to: '/vision', label: 'Vision Intelligence', icon: HiOutlineCamera },
  { to: '/plant-twin', label: 'Digital Plant Twin', icon: HiOutlineMap },
  { to: '/equipment', label: 'Equipment Profile', icon: HiOutlineCog },
  { to: '/compliance', label: 'Compliance Checker', icon: HiOutlineClipboardCheck },
  { to: '/incidents', label: 'Incident Intelligence', icon: HiOutlineExclamation },
  { to: '/blockchain', label: 'Blockchain Audit', icon: HiOutlineLink }
];

export default function Sidebar({ mobileOpen, onClose }) {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-green-500/15 text-green-400'
        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
    }`;

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-700/60 bg-[#0f172a] p-5 transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <button
          type="button"
          className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden"
          onClick={onClose}
          aria-label="Close menu"
        >
          <HiOutlineX className="text-xl" />
        </button>

        <div className="mb-8 flex items-center gap-3 border-b border-slate-700/60 pb-6">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-green-500/15">
            <FaBrain className="text-xl text-green-400" />
            <FaHelmetSafety className="absolute -bottom-1 -right-1 text-sm text-green-300" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">PlantIQ</h1>
            <p className="text-xs text-slate-500">Industrial Intelligence</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass} onClick={onClose}>
              <Icon className="shrink-0 text-lg" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
