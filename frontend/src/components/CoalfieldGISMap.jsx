import React, { useState } from 'react';
import {
  HiOutlineLocationMarker,
  HiOutlineOfficeBuilding,
  HiOutlineDocumentText,
  HiOutlineShieldCheck,
  HiOutlineCheckCircle
} from 'react-icons/hi';

const CIL_LOCATIONS = [
  {
    id: 'cmpdi_hq',
    name: 'CMPDI Central Headquarters',
    type: 'cmpdi_ri',
    city: 'Ranchi, Jharkhand',
    coords: '23°21\'00" N, 85°19\'00" E',
    subsidiary: 'CMPDI',
    targetMT: 'N/A (Exploration & Planning)',
    actualMT: 'N/A',
    role: 'Apex Planning, Mineral Exploration, Geoinformatics & Parliamentary Dossier Clearing',
    keyProject: 'National Coal Inventory & Geological Database',
    linkedDocs: ['cmpdi_borehole_scanned.pdf']
  },
  {
    id: 'ri2_dhanbad',
    name: 'CMPDI Regional Institute - II',
    type: 'cmpdi_ri',
    city: 'Dhanbad, Jharkhand',
    coords: '23°47\'15" N, 86°24\'40" E',
    subsidiary: 'BCCL / CMPDI',
    targetMT: '41.5 MT',
    actualMT: '40.2 MT',
    role: 'Jharia Coalfield Deep Exploration, Coking Coal Litholog Audits',
    keyProject: 'Borehole CMPDI/JHR/BH-204 (Seams XIV-XVIII)',
    linkedDocs: ['cmpdi_borehole_scanned.pdf', 'parliamentary_coal_inquiry_reply.pdf']
  },
  {
    id: 'secl_gevra',
    name: 'SECL Gevra Opencast Project',
    type: 'mine_project',
    city: 'Korba, Chhattisgarh',
    coords: '22°20\'00" N, 82°35\'00" E',
    subsidiary: 'SECL',
    targetMT: '182.0 MT',
    actualMT: '178.5 MT',
    role: 'Asia’s Largest Opencast Coal Mine, Mega HEMM Dragline Operations',
    keyProject: 'CAAQM PM10 Compliance & South Dump-3 Stabilization',
    linkedDocs: ['secl_environmental_notice.jpg', 'parliamentary_coal_inquiry_reply.pdf']
  },
  {
    id: 'mcl_talcher',
    name: 'MCL Talcher & Ib Valley Coalfields',
    type: 'subsidiary',
    city: 'Sambalpur, Odisha',
    coords: '20°57\'00" N, 85°13\'00" E',
    subsidiary: 'MCL',
    targetMT: '204.0 MT',
    actualMT: '206.1 MT',
    role: 'Highest Producing CIL Subsidiary (+2.1 MT Surplus Achievement)',
    keyProject: 'Mega Power Coal Despatch Corridor',
    linkedDocs: ['parliamentary_coal_inquiry_reply.pdf']
  },
  {
    id: 'ncl_singrauli',
    name: 'NCL Singrauli Coalfield',
    type: 'subsidiary',
    city: 'Singrauli, MP / UP',
    coords: '24°12\'00" N, 82°40\'00" E',
    subsidiary: 'NCL',
    targetMT: '135.0 MT',
    actualMT: '136.2 MT',
    role: 'Pithead Super Thermal Power Plant Coal Feeder (+1.2 MT Surplus)',
    keyProject: 'Rapid Loading Systems (RLS) & SILO Offtake',
    linkedDocs: ['parliamentary_coal_inquiry_reply.pdf']
  },
  {
    id: 'ccl_ranchi',
    name: 'CCL Central Coalfields',
    type: 'subsidiary',
    city: 'Ranchi / Bokaro, Jharkhand',
    coords: '23°45\'00" N, 85°50\'00" E',
    subsidiary: 'CCL',
    targetMT: '84.0 MT',
    actualMT: '86.5 MT',
    role: 'North Karanpura & Bokaro Coalfield Operations (+2.5 MT Surplus)',
    keyProject: 'Piparwar In-Pit Crushing & Conveying',
    linkedDocs: ['parliamentary_coal_inquiry_reply.pdf']
  },
  {
    id: 'wcl_nagpur',
    name: 'WCL Western Coalfields',
    type: 'subsidiary',
    city: 'Nagpur, Maharashtra',
    coords: '21°09\'00" N, 79°05\'00" E',
    subsidiary: 'WCL',
    targetMT: '67.0 MT',
    actualMT: '65.4 MT',
    role: 'Wardha Valley & Pench-Kanhan Coalfields',
    keyProject: 'Deep Underground & Continuous Miner Systems',
    linkedDocs: ['parliamentary_coal_inquiry_reply.pdf']
  },
  {
    id: 'ecl_sanctoria',
    name: 'ECL Eastern Coalfields',
    type: 'subsidiary',
    city: 'Sanctoria / Asansol, West Bengal',
    coords: '23°41\'00" N, 86°51\'00" E',
    subsidiary: 'ECL',
    targetMT: '42.0 MT',
    actualMT: '39.8 MT',
    role: 'Raniganj Coalfield Birthplace of Indian Coal Mining',
    keyProject: 'High GCV Thermal & Metallurgical Seams',
    linkedDocs: ['parliamentary_coal_inquiry_reply.pdf']
  }
];

export default function CoalfieldGISMap() {
  const [selectedLocation, setSelectedLocation] = useState(CIL_LOCATIONS[1]); // default to RI-2 Dhanbad
  const [filterType, setFilterType] = useState('all');

  const filteredLocations = CIL_LOCATIONS.filter(loc => {
    if (filterType === 'all') return true;
    if (filterType === 'cmpdi_ri') return loc.type === 'cmpdi_ri';
    if (filterType === 'subsidiary') return loc.type === 'subsidiary';
    if (filterType === 'mine_project') return loc.type === 'mine_project';
    return true;
  });

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-600 animate-pulse" />
            <h3 className="text-base font-bold text-slate-900">
              CIL Coalfield GIS & CMPDI Regional Institutes Network
            </h3>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
              Pan-India Spatial Traceability
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Geospatial reference pinning extracted borehole coordinates, regional institutes (RI-I to RI-VII), and operating subsidiaries.
          </p>
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setFilterType('all')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              filterType === 'all'
                ? 'border border-emerald-400 bg-emerald-100 text-emerald-950 font-bold shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Nodes ({CIL_LOCATIONS.length})
          </button>
          <button
            onClick={() => setFilterType('cmpdi_ri')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              filterType === 'cmpdi_ri'
                ? 'border border-emerald-400 bg-emerald-100 text-emerald-950 font-bold shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            CMPDI RIs
          </button>
          <button
            onClick={() => setFilterType('subsidiary')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              filterType === 'subsidiary'
                ? 'border border-emerald-400 bg-emerald-100 text-emerald-950 font-bold shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Subsidiaries
          </button>
          <button
            onClick={() => setFilterType('mine_project')}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              filterType === 'mine_project'
                ? 'border border-emerald-400 bg-emerald-100 text-emerald-950 font-bold shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Active Projects
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Location Grid List */}
        <div className="lg:col-span-6 space-y-2 max-h-[380px] overflow-y-auto pr-1">
          {filteredLocations.map(loc => {
            const isSelected = selectedLocation?.id === loc.id;
            return (
              <div
                key={loc.id}
                onClick={() => setSelectedLocation(loc)}
                className={`p-3 rounded-xl border cursor-pointer transition ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/60 shadow-xs ring-1 ring-emerald-500'
                    : 'border-slate-200 bg-slate-50/40 hover:bg-slate-100/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <HiOutlineLocationMarker className={`text-base ${isSelected ? 'text-emerald-700' : 'text-slate-400'}`} />
                    <span className="text-xs font-bold text-slate-900">{loc.name}</span>
                  </div>
                  <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700 border border-slate-200">
                    {loc.subsidiary}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{loc.city}</span>
                  <span className="font-mono text-[10px]">{loc.coords}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Location Card & Document Attribution */}
        <div className="lg:col-span-6">
          {selectedLocation ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between border-b border-emerald-200 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
                      Geospatial Node Details
                    </span>
                    <h4 className="text-sm font-black text-slate-900 mt-0.5">
                      {selectedLocation.name}
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">{selectedLocation.city}</p>
                  </div>
                  <span className="rounded-lg border border-emerald-300 bg-emerald-100 text-emerald-950 px-2.5 py-1 text-xs font-bold">
                    {selectedLocation.subsidiary}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-white p-2 border border-emerald-100">
                    <span className="text-[10px] text-slate-400 block font-semibold">GPS Coordinates</span>
                    <span className="font-mono font-bold text-slate-800">{selectedLocation.coords}</span>
                  </div>
                  <div className="rounded-lg bg-white p-2 border border-emerald-100">
                    <span className="text-[10px] text-slate-400 block font-semibold">Production Status</span>
                    <span className="font-bold text-slate-800">{selectedLocation.actualMT}</span>
                  </div>
                </div>

                <div className="mt-3 rounded-lg bg-white p-3 border border-emerald-100 text-xs">
                  <span className="font-bold text-slate-800 block mb-1">Role & Mandate</span>
                  <p className="text-slate-600 text-[11px] leading-relaxed">{selectedLocation.role}</p>
                </div>

                <div className="mt-2.5 rounded-lg bg-white p-3 border border-emerald-100 text-xs">
                  <span className="font-bold text-slate-800 block mb-1">Key Exploration Project</span>
                  <p className="text-emerald-800 font-semibold text-[11px]">{selectedLocation.keyProject}</p>
                </div>
              </div>

              {/* Linked Ingested Documents */}
              <div className="mt-3 pt-3 border-t border-emerald-200/80">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                  Associated Archival Documents
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedLocation.linkedDocs.map(doc => (
                    <span
                      key={doc}
                      className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-medium text-slate-800 border border-slate-200"
                    >
                      <HiOutlineDocumentText className="text-emerald-700" />
                      {doc}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-400 h-full flex items-center justify-center">
              Select a location to inspect spatial intelligence.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
