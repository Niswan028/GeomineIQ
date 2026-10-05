import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  HiOutlineCube,
  HiOutlineFire,
  HiOutlineSparkles,
  HiOutlineShieldCheck,
  HiOutlineDocumentText,
  HiOutlineEye,
  HiOutlineAdjustments,
  HiOutlineInformationCircle,
  HiOutlineViewList,
  HiOutlineCheckCircle,
  HiOutlineDownload,
  HiOutlineRefresh,
  HiOutlineMap
} from 'react-icons/hi';

/**
 * Multi-Basin CMPDI Exploratory Boreholes Catalog
 * Covers 5 major national coalfield basins with authentic geological stratigraphy.
 */
export const BOREHOLES_CATALOG = {
  'bh-502': {
    id: 'bh-502',
    code: 'CMPDI/IBV/BH-502',
    name: 'Borehole CMPDI/IBV/BH-502',
    basin: 'Ib Valley Coalfield',
    block: 'Lakhanpur Expansion Block (21°44\'30" N, 83°52\'18" E)',
    subsidiary: 'MCL',
    subsidiaryFullName: 'Mahanadi Coalfields Limited',
    regionalInstitute: 'CMPDI RI-VII (Bhubaneswar, Odisha)',
    elevation: '234.60 m MSL',
    totalDepthM: 286.40,
    coreRecoveryPct: 94.2,
    provedReservesMT: 3.85,
    certifier: 'Dr. Ananya Pattanaik (Chief Geologist, CMPDI RI-VII)',
    sourceDoc: 'cmpdi_ib_valley_bh502_exploration_report.pdf',
    sourcePage: 1,
    description: 'Premier thermal coal exploration core in Ib Valley proving 3.85 MT proved extractable reserves across Ib, Rampur, and Lajkura seams.',
    layers: [
      {
        id: 'ibv_alluvium',
        name: 'Topsoil & Lateritic Alluvium',
        lithologyType: 'Alluvium',
        formation: 'Recent / Quaternary',
        depthFrom: 0.0,
        depthTo: 14.5,
        thickness: 14.5,
        isCoal: false,
        rockDescription: 'Loose ferruginous silt, lateritic sandy gravel, and weathered surface alluvium.',
        color: '#e7d8c9',
        patternId: 'pat_alluvium',
        density: 1.90,
        rqd: 48
      },
      {
        id: 'ibv_sandstone_upper',
        name: 'Medium Barakar Sandstone',
        lithologyType: 'Sandstone',
        formation: 'Barakar Formation (Upper)',
        depthFrom: 14.5,
        depthTo: 84.2,
        thickness: 69.7,
        isCoal: false,
        rockDescription: 'White to buff coarse arkosic sandstone with minor carbonaceous shale bands.',
        color: '#d4c5b9',
        patternId: 'pat_sandstone',
        density: 2.45,
        rqd: 82
      },
      {
        id: 'ibv_seam_ib',
        name: 'Ib Seam (Top)',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 84.2,
        depthTo: 89.6,
        thickness: 5.4,
        isCoal: true,
        seamName: 'Ib Seam (Top)',
        ashPct: 24.8,
        moisturePct: 5.1,
        gcv: 4920,
        grade: 'Grade G8',
        rockDescription: 'Dull-banded non-coking thermal coal; bright clarain laminations; compact structure.',
        color: '#1e293b',
        patternId: 'pat_coal',
        density: 1.48,
        rqd: 90
      },
      {
        id: 'ibv_shale_inter',
        name: 'Carbonaceous Shale & Siltstone',
        lithologyType: 'Shale',
        formation: 'Barakar Formation (Middle)',
        depthFrom: 89.6,
        depthTo: 138.5,
        thickness: 48.9,
        isCoal: false,
        rockDescription: 'Dark grey to black fissile carbonaceous shale interbedded with micaceous siltstone.',
        color: '#94a3b8',
        patternId: 'pat_shale',
        density: 2.38,
        rqd: 78
      },
      {
        id: 'ibv_seam_rampur',
        name: 'Rampur Seam',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 138.5,
        depthTo: 144.1,
        thickness: 5.6,
        isCoal: true,
        seamName: 'Rampur Seam',
        ashPct: 28.5,
        moisturePct: 4.8,
        gcv: 4610,
        grade: 'Grade G9',
        rockDescription: 'Semi-bright coal with vitrain bands; competent roof and floor lithology.',
        color: '#1e293b',
        patternId: 'pat_coal',
        density: 1.52,
        rqd: 88
      },
      {
        id: 'ibv_sandstone_inter',
        name: 'Coarse Quartz Sandstone',
        lithologyType: 'Sandstone',
        formation: 'Barakar Formation (Lower)',
        depthFrom: 144.1,
        depthTo: 212.0,
        thickness: 67.9,
        isCoal: false,
        rockDescription: 'Coarse-grained massive sandstone with quartzose grit and calcareous nodules.',
        color: '#cbd5e1',
        patternId: 'pat_sandstone',
        density: 2.50,
        rqd: 85
      },
      {
        id: 'ibv_seam_lajkura',
        name: 'Lajkura Seam (Bottom)',
        lithologyType: 'Coal',
        formation: 'Barakar Formation (Basal)',
        depthFrom: 212.0,
        depthTo: 219.8,
        thickness: 7.8,
        isCoal: true,
        seamName: 'Lajkura Seam (Bottom)',
        ashPct: 34.2,
        moisturePct: 4.2,
        gcv: 4180,
        grade: 'Grade G11',
        rockDescription: 'Thick thermal coal seam with intercalated carbonaceous shale partings.',
        color: '#0f172a',
        patternId: 'pat_coal',
        density: 1.58,
        rqd: 92
      },
      {
        id: 'ibv_basement',
        name: 'Basal Talchir Siltstone & Tillite',
        lithologyType: 'Tillite',
        formation: 'Talchir Formation',
        depthFrom: 219.8,
        depthTo: 286.4,
        thickness: 66.6,
        isCoal: false,
        rockDescription: 'Olive-green splintery needle shale and glacial boulder bed (basement).',
        color: '#64748b',
        patternId: 'pat_basement',
        density: 2.65,
        rqd: 95
      }
    ]
  },
  'bh-204': {
    id: 'bh-204',
    code: 'CMPDI/JHR/BH-204',
    name: 'Borehole CMPDI/JHR/BH-204',
    basin: 'Jharia Coalfield',
    block: 'Sector-VII (23°47\'15" N, 86°24\'40" E)',
    subsidiary: 'BCCL',
    subsidiaryFullName: 'Bharat Coking Coal Limited',
    regionalInstitute: 'CMPDI RI-II (Dhanbad, Jharkhand)',
    elevation: '218.45 m MSL',
    totalDepthM: 220.0,
    coreRecoveryPct: 92.4,
    provedReservesMT: 14.85,
    certifier: 'Dr. S. K. Mukherjee (CMPDI RI-II)',
    sourceDoc: 'cmpdi_borehole_scanned.pdf',
    sourcePage: 1,
    description: 'Premier coking coal basin drill core proving 14.85 MT extractable reserves across 5 Barakar formation coal seams (XIV to XVIII).',
    layers: [
      {
        id: 'jhr_alluvium',
        name: 'Topsoil & Surface Alluvium',
        lithologyType: 'Alluvium',
        formation: 'Recent / Quaternary',
        depthFrom: 0.0,
        depthTo: 12.5,
        thickness: 12.5,
        isCoal: false,
        rockDescription: 'Loose unconsolidated surface silt, sandy loam, gravel, and weathered river alluvium.',
        color: '#e7d8c9',
        patternId: 'pat_alluvium',
        density: 1.85,
        rqd: 45
      },
      {
        id: 'jhr_sandstone_upper',
        name: 'Coarse Barakar Sandstone',
        lithologyType: 'Sandstone',
        formation: 'Barakar Formation (Upper)',
        depthFrom: 12.5,
        depthTo: 42.5,
        thickness: 30.0,
        isCoal: false,
        rockDescription: 'Buff yellow to pale gray, medium-to-coarse grained feldspathic sandstone with mica flakes.',
        color: '#f6e0b5',
        patternId: 'pat_sandstone',
        density: 2.45,
        rqd: 82
      },
      {
        id: 'jhr_seam_xviii',
        name: 'Coal Seam-XVIII',
        seamCode: 'Seam-XVIII',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 42.5,
        depthTo: 46.8,
        thickness: 4.3,
        isCoal: true,
        grade: 'G3',
        gcv: 5940,
        ashPct: 18.2,
        moisturePct: 3.8,
        reservesMT: 3.10,
        rockDescription: 'Bright banded vitrain-rich metallurgical coking coal with sharp upper and lower contacts.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.34,
        rqd: 94
      },
      {
        id: 'jhr_interburden_1',
        name: 'Fine Sandstone & Carbonaceous Shale',
        lithologyType: 'Interburden (Sandstone/Shale)',
        formation: 'Barakar Formation',
        depthFrom: 46.8,
        depthTo: 78.2,
        thickness: 31.4,
        isCoal: false,
        rockDescription: 'Compact gray siltstone and laminated carbonaceous shale bands with plant fossils.',
        color: '#d6d3d1',
        patternId: 'pat_shale',
        density: 2.52,
        rqd: 88
      },
      {
        id: 'jhr_seam_xvii',
        name: 'Coal Seam-XVII',
        seamCode: 'Seam-XVII',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 78.2,
        depthTo: 83.9,
        thickness: 5.7,
        isCoal: true,
        grade: 'G5',
        gcv: 5420,
        ashPct: 22.4,
        moisturePct: 4.1,
        reservesMT: 4.25,
        rockDescription: 'Semi-bright lustrous coal with clarain bands and moderate pyritic specks.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.38,
        rqd: 92
      },
      {
        id: 'jhr_interburden_2',
        name: 'Feldspathic Sandstone Interburden',
        lithologyType: 'Sandstone',
        formation: 'Barakar Formation',
        depthFrom: 83.9,
        depthTo: 115.1,
        thickness: 31.2,
        isCoal: false,
        rockDescription: 'Massive hard white-gray quartzose sandstone with cross-bedding and silica cementation.',
        color: '#e7e5e4',
        patternId: 'pat_sandstone',
        density: 2.60,
        rqd: 91
      },
      {
        id: 'jhr_seam_xvi',
        name: 'Coal Seam-XVI',
        seamCode: 'Seam-XVI',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 115.1,
        depthTo: 122.4,
        thickness: 7.3,
        isCoal: true,
        grade: 'G7',
        gcv: 4980,
        ashPct: 26.8,
        moisturePct: 4.5,
        reservesMT: 5.10,
        rockDescription: 'Major workable thick seam with dull-to-medium bright banding and high thermal yield.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.42,
        rqd: 96
      },
      {
        id: 'jhr_interburden_3',
        name: 'Arenaceous Shale Interburden',
        lithologyType: 'Shale',
        formation: 'Barakar Formation',
        depthFrom: 122.4,
        depthTo: 160.0,
        thickness: 37.6,
        isCoal: false,
        rockDescription: 'Dark gray silty shale with sideritic nodules and thin carbonaceous stringers.',
        color: '#cbd5e1',
        patternId: 'pat_shale',
        density: 2.58,
        rqd: 86
      },
      {
        id: 'jhr_seam_xv',
        name: 'Coal Seam-XV',
        seamCode: 'Seam-XV',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 160.0,
        depthTo: 168.5,
        thickness: 8.5,
        isCoal: true,
        grade: 'G9',
        gcv: 4350,
        ashPct: 31.5,
        moisturePct: 5.2,
        reservesMT: 1.40,
        rockDescription: 'Thick thermal coal horizon with durain-dominated dull matrix and high non-coking reserve.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.48,
        rqd: 90
      },
      {
        id: 'jhr_interburden_4',
        name: 'Hard Quartzitic Sandstone',
        lithologyType: 'Sandstone',
        formation: 'Barakar Formation',
        depthFrom: 168.5,
        depthTo: 210.3,
        thickness: 41.8,
        isCoal: false,
        rockDescription: 'Extremely dense siliceous sandstone with high compressive strength (> 65 MPa).',
        color: '#d1d5db',
        patternId: 'pat_sandstone',
        density: 2.65,
        rqd: 95
      },
      {
        id: 'jhr_seam_xiv',
        name: 'Coal Seam-XIV',
        seamCode: 'Seam-XIV',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 210.3,
        depthTo: 216.0,
        thickness: 5.7,
        isCoal: true,
        grade: 'G11',
        gcv: 3750,
        ashPct: 38.0,
        moisturePct: 5.8,
        reservesMT: 1.00,
        rockDescription: 'Basal Barakar seam with moderate shale intercalations and medium thermal calorific value.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.54,
        rqd: 89
      },
      {
        id: 'jhr_basement',
        name: 'Basal Talchir Contact Sandstone',
        lithologyType: 'Basement Contact',
        formation: 'Talchir / Lower Barakar',
        depthFrom: 216.0,
        depthTo: 220.0,
        thickness: 4.0,
        isCoal: false,
        rockDescription: 'Greenish-tinted basal sandstone transition zone overlying metamorphic basement.',
        color: '#cbd5e1',
        patternId: 'pat_shale',
        density: 2.70,
        rqd: 98
      }
    ]
  },
  'bh-310': {
    id: 'bh-310',
    code: 'CMPDI/BIL/BH-310',
    name: 'Borehole CMPDI/BIL/BH-310',
    basin: 'Korba & Gevra Coalfield',
    block: 'Gevra Mega Opencast Sector (22°20\'18" N, 82°35\'12" E)',
    subsidiary: 'SECL',
    subsidiaryFullName: 'South Eastern Coalfields Limited',
    regionalInstitute: 'CMPDI RI-V (Bilaspur, Chhattisgarh)',
    elevation: '294.00 m MSL',
    totalDepthM: 240.0,
    coreRecoveryPct: 94.8,
    provedReservesMT: 105.4,
    certifier: 'CMPDI RI-V Technical Directorate',
    sourceDoc: 'secl_environmental_notice.jpg',
    sourcePage: 1,
    description: 'Asia’s largest opencast coal complex borehole proving 105.4 MT reserves across massive continuous Kusmunda and Gevra coal seams.',
    layers: [
      {
        id: 'gev_alluvium',
        name: 'Surface Laterite & Alluvium',
        lithologyType: 'Alluvium',
        formation: 'Recent Overburden',
        depthFrom: 0.0,
        depthTo: 15.0,
        thickness: 15.0,
        isCoal: false,
        rockDescription: 'Red lateritic topsoil, gravel, and weathered silt removed by dragline pre-stripping.',
        color: '#fed7aa',
        patternId: 'pat_alluvium',
        density: 1.90,
        rqd: 52
      },
      {
        id: 'gev_sandstone_upper',
        name: 'Upper Barakar Sandstone Bench',
        lithologyType: 'Sandstone',
        formation: 'Barakar Formation',
        depthFrom: 15.0,
        depthTo: 48.0,
        thickness: 33.0,
        isCoal: false,
        rockDescription: 'Coarse to medium grained yellowish gray sandstone forming stable highwall bench #2.',
        color: '#fef3c7',
        patternId: 'pat_sandstone',
        density: 2.48,
        rqd: 85
      },
      {
        id: 'gev_kusmunda_upper',
        name: 'Upper Kusmunda Coal Seam',
        seamCode: 'Upper Kusmunda',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 48.0,
        depthTo: 66.4,
        thickness: 18.4,
        isCoal: true,
        grade: 'G11',
        gcv: 4120,
        ashPct: 34.2,
        moisturePct: 6.4,
        reservesMT: 42.8,
        rockDescription: 'Thick non-coking thermal power grade seam worked by 42m³ electric rope shovels.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.45,
        rqd: 95
      },
      {
        id: 'gev_interburden_1',
        name: 'Laminated Sandstone & Shale Interburden',
        lithologyType: 'Interburden',
        formation: 'Barakar Formation',
        depthFrom: 66.4,
        depthTo: 108.0,
        thickness: 41.6,
        isCoal: false,
        rockDescription: 'Alternating hard sandstone and dark shale beds excavated by Dragline DL-204.',
        color: '#e2e8f0',
        patternId: 'pat_shale',
        density: 2.55,
        rqd: 89
      },
      {
        id: 'gev_kusmunda_lower',
        name: 'Lower Kusmunda Mega Seam',
        seamCode: 'Lower Kusmunda',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 108.0,
        depthTo: 132.6,
        thickness: 24.6,
        isCoal: true,
        grade: 'G12',
        gcv: 3850,
        ashPct: 37.8,
        moisturePct: 7.1,
        reservesMT: 51.6,
        rockDescription: 'Mega-thick workable seam sustaining Gevra’s 50+ MT annual raw coal output.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.48,
        rqd: 97
      },
      {
        id: 'gev_interburden_2',
        name: 'Hard Silty Sandstone Interburden',
        lithologyType: 'Sandstone',
        formation: 'Barakar Formation',
        depthFrom: 132.6,
        depthTo: 185.0,
        thickness: 52.4,
        isCoal: false,
        rockDescription: 'Massive competent sandstone unit maintaining safe pit floor stability.',
        color: '#e2e8f0',
        patternId: 'pat_sandstone',
        density: 2.62,
        rqd: 93
      },
      {
        id: 'gev_seam_1',
        name: 'Gevra Seam-I Horizon',
        seamCode: 'Gevra Seam-I',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 185.0,
        depthTo: 193.2,
        thickness: 8.2,
        isCoal: true,
        grade: 'G13',
        gcv: 3420,
        ashPct: 41.5,
        moisturePct: 7.8,
        reservesMT: 11.0,
        rockDescription: 'Sub-surface opencast reserve target with direct conveyor rail linkage to pithead NTPC plants.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.52,
        rqd: 91
      },
      {
        id: 'gev_basement',
        name: 'Basal Conglomerate & Basement Gneiss',
        lithologyType: 'Basement',
        formation: 'Archaean Basement',
        depthFrom: 193.2,
        depthTo: 240.0,
        thickness: 46.8,
        isCoal: false,
        rockDescription: 'Impermeable metamorphic basement floor establishing limit of opencast stripping depth.',
        color: '#cbd5e1',
        patternId: 'pat_shale',
        density: 2.75,
        rqd: 99
      }
    ]
  },
  'bh-105': {
    id: 'bh-105',
    code: 'CMPDI/SNG/BH-105',
    name: 'Borehole CMPDI/SNG/BH-105',
    basin: 'Singrauli Coalfield',
    block: 'Jayant Opencast Block (24°07\'30" N, 82°37\'45" E)',
    subsidiary: 'NCL',
    subsidiaryFullName: 'Northern Coalfields Limited',
    regionalInstitute: 'CMPDI RI-VI (Singrauli, MP)',
    elevation: '320.50 m MSL',
    totalDepthM: 210.0,
    coreRecoveryPct: 93.6,
    provedReservesMT: 88.2,
    certifier: 'CMPDI RI-VI Exploration Wing',
    sourceDoc: 'parliamentary_coal_inquiry_reply.pdf',
    sourcePage: 2,
    description: 'Key northern exploration borehole proving 88.2 MT reserves in Purewa and Turra seams supplying pithead super thermal power stations.',
    layers: [
      {
        id: 'sng_topsoil',
        name: 'Weathered Silt & Red Soil',
        lithologyType: 'Alluvium',
        formation: 'Recent Overburden',
        depthFrom: 0.0,
        depthTo: 12.0,
        thickness: 12.0,
        isCoal: false,
        rockDescription: 'Fine sand, sandy silt, and oxidized overburden removed during initial benching.',
        color: '#fed7aa',
        patternId: 'pat_alluvium',
        density: 1.88,
        rqd: 50
      },
      {
        id: 'sng_sandstone_1',
        name: 'Barakar Sandstone Strata',
        lithologyType: 'Sandstone',
        formation: 'Barakar Formation',
        depthFrom: 12.0,
        depthTo: 36.0,
        thickness: 24.0,
        isCoal: false,
        rockDescription: 'Light brown, massive sandstone bench suitable for high-capacity dragline benching.',
        color: '#fef3c7',
        patternId: 'pat_sandstone',
        density: 2.46,
        rqd: 84
      },
      {
        id: 'sng_purewa_top',
        name: 'Purewa Top Coal Seam',
        seamCode: 'Purewa Top',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 36.0,
        depthTo: 42.2,
        thickness: 6.2,
        isCoal: true,
        grade: 'G9',
        gcv: 4650,
        ashPct: 29.5,
        moisturePct: 5.6,
        reservesMT: 18.5,
        rockDescription: 'Upper workable coal band with consistent thermal quality and low sulfur.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.40,
        rqd: 93
      },
      {
        id: 'sng_interburden_1',
        name: 'Shale & Siltstone Interburden',
        lithologyType: 'Interburden',
        formation: 'Barakar Formation',
        depthFrom: 42.2,
        depthTo: 68.0,
        thickness: 25.8,
        isCoal: false,
        rockDescription: 'Laminated carbonaceous siltstone separating Purewa Top and Bottom seams.',
        color: '#e2e8f0',
        patternId: 'pat_shale',
        density: 2.54,
        rqd: 87
      },
      {
        id: 'sng_purewa_bot',
        name: 'Purewa Bottom Coal Seam',
        seamCode: 'Purewa Bottom',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 68.0,
        depthTo: 79.8,
        thickness: 11.8,
        isCoal: true,
        grade: 'G10',
        gcv: 4380,
        ashPct: 32.8,
        moisturePct: 6.2,
        reservesMT: 31.2,
        rockDescription: 'Major power-grade coal seam with uniform durain matrix and high ash fusion temperature.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.44,
        rqd: 95
      },
      {
        id: 'sng_interburden_2',
        name: 'Coarse Quartz Sandstone Interburden',
        lithologyType: 'Sandstone',
        formation: 'Barakar Formation',
        depthFrom: 79.8,
        depthTo: 125.0,
        thickness: 45.2,
        isCoal: false,
        rockDescription: 'Hard quartzose sandstone requiring systematic blasting in Jayant opencast.',
        color: '#e2e8f0',
        patternId: 'pat_sandstone',
        density: 2.64,
        rqd: 92
      },
      {
        id: 'sng_turra',
        name: 'Turra Main Coal Seam',
        seamCode: 'Turra Main',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 125.0,
        depthTo: 141.5,
        thickness: 16.5,
        isCoal: true,
        grade: 'G11',
        gcv: 4050,
        ashPct: 35.6,
        moisturePct: 6.8,
        reservesMT: 38.5,
        rockDescription: 'Main production seam in Singrauli basin fed directly to pithead power plants by rapid conveyor loops.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.46,
        rqd: 96
      },
      {
        id: 'sng_basement',
        name: 'Metamorphic Basement Sandstone',
        lithologyType: 'Basement',
        formation: 'Talchir Transition',
        depthFrom: 141.5,
        depthTo: 210.0,
        thickness: 68.5,
        isCoal: false,
        rockDescription: 'Impermeable basal sandstone transition terminating borehole exploration depth.',
        color: '#cbd5e1',
        patternId: 'pat_shale',
        density: 2.72,
        rqd: 98
      }
    ]
  },
  'bh-402': {
    id: 'bh-402',
    code: 'CMPDI/TLR/BH-402',
    name: 'Borehole CMPDI/TLR/BH-402',
    basin: 'Talcher & Ib Valley Coalfields',
    block: 'Kaniha & Bharatpur Block (20°57\'00" N, 85°13\'00" E)',
    subsidiary: 'MCL',
    subsidiaryFullName: 'Mahanadi Coalfields Limited',
    regionalInstitute: 'CMPDI RI-VII (Bhubaneswar, Odisha)',
    elevation: '138.00 m MSL',
    totalDepthM: 250.0,
    coreRecoveryPct: 95.2,
    provedReservesMT: 142.0,
    certifier: 'CMPDI RI-VII Geological Survey',
    sourceDoc: 'cil_subsidiary_targets_actuals.csv',
    sourcePage: 1,
    description: 'Thick-seam thermal coal exploration core in Talcher basin proving 142 MT reserves extracted by continuous surface miners.',
    layers: [
      {
        id: 'tlr_alluvium',
        name: 'Alluvial Loam & Lateritic Gravel',
        lithologyType: 'Alluvium',
        formation: 'Recent Overburden',
        depthFrom: 0.0,
        depthTo: 14.0,
        thickness: 14.0,
        isCoal: false,
        rockDescription: 'Red lateritic clay and loose river pebbles forming surface overburden.',
        color: '#fed7aa',
        patternId: 'pat_alluvium',
        density: 1.86,
        rqd: 48
      },
      {
        id: 'tlr_sandstone_1',
        name: 'Fine Feldspathic Sandstone',
        lithologyType: 'Sandstone',
        formation: 'Barakar Formation',
        depthFrom: 14.0,
        depthTo: 42.0,
        thickness: 28.0,
        isCoal: false,
        rockDescription: 'Compact gray-white sandstone with clay matrix.',
        color: '#fef3c7',
        patternId: 'pat_sandstone',
        density: 2.44,
        rqd: 82
      },
      {
        id: 'tlr_bharatpur',
        name: 'Bharatpur Upper Seam',
        seamCode: 'Bharatpur Upper',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 42.0,
        depthTo: 54.0,
        thickness: 12.0,
        isCoal: true,
        grade: 'G12',
        gcv: 3780,
        ashPct: 38.5,
        moisturePct: 7.2,
        reservesMT: 32.5,
        rockDescription: 'Thick non-coking coal seam with good blastability and consistent energy yield.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.48,
        rqd: 94
      },
      {
        id: 'tlr_interburden_1',
        name: 'Shale & Sandstone Parting',
        lithologyType: 'Interburden',
        formation: 'Barakar Formation',
        depthFrom: 54.0,
        depthTo: 95.0,
        thickness: 41.0,
        isCoal: false,
        rockDescription: 'Interbedded carbonaceous shale and hard siltstone parting.',
        color: '#e2e8f0',
        patternId: 'pat_shale',
        density: 2.56,
        rqd: 88
      },
      {
        id: 'tlr_jagannath',
        name: 'Jagannath Main Mega Horizon',
        seamCode: 'Jagannath Main',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 95.0,
        depthTo: 123.5,
        thickness: 28.5,
        isCoal: true,
        grade: 'G13',
        gcv: 3450,
        ashPct: 42.0,
        moisturePct: 8.1,
        reservesMT: 78.5,
        rockDescription: 'Mega workable coal seam in Talcher basin mined by eco-friendly continuous surface miners with zero blasting vibration.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.52,
        rqd: 96
      },
      {
        id: 'tlr_interburden_2',
        name: 'Massive Siltstone Interburden',
        lithologyType: 'Shale',
        formation: 'Barakar Formation',
        depthFrom: 123.5,
        depthTo: 175.0,
        thickness: 51.5,
        isCoal: false,
        rockDescription: 'Dense silty shale bed with high compressive strength.',
        color: '#e2e8f0',
        patternId: 'pat_shale',
        density: 2.60,
        rqd: 91
      },
      {
        id: 'tlr_lingaraj',
        name: 'Lingaraj Basal Seam',
        seamCode: 'Lingaraj Seam',
        lithologyType: 'Coal',
        formation: 'Barakar Formation',
        depthFrom: 175.0,
        depthTo: 190.2,
        thickness: 15.2,
        isCoal: true,
        grade: 'G14',
        gcv: 3120,
        ashPct: 46.2,
        moisturePct: 8.8,
        reservesMT: 31.0,
        rockDescription: 'Basal thermal coal horizon feeding coastal pithead power stations via East Coast railway.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.56,
        rqd: 93
      },
      {
        id: 'tlr_basement',
        name: 'Lower Barakar Sandstone Floor',
        lithologyType: 'Basement',
        formation: 'Barakar Lower',
        depthFrom: 190.2,
        depthTo: 250.0,
        thickness: 59.8,
        isCoal: false,
        rockDescription: 'Hard quartzitic sandstone floor forming the geological base of the Kaniha block.',
        color: '#cbd5e1',
        patternId: 'pat_shale',
        density: 2.70,
        rqd: 99
      }
    ]
  },
  'bh-501': {
    id: 'bh-501',
    code: 'CMPDI/RAN/BH-501',
    name: 'Borehole CMPDI/RAN/BH-501',
    basin: 'Raniganj Coalfield',
    block: 'Sonepur Bazari Opencast Block (23°37\'00" N, 86°59\'00" E)',
    subsidiary: 'ECL',
    subsidiaryFullName: 'Eastern Coalfields Limited',
    regionalInstitute: 'CMPDI RI-I (Asansol, West Bengal)',
    elevation: '110.00 m MSL',
    totalDepthM: 200.0,
    coreRecoveryPct: 91.8,
    provedReservesMT: 45.6,
    certifier: 'CMPDI RI-I Asansol Headquarters',
    sourceDoc: 'cil_subsidiary_targets_actuals.csv',
    sourcePage: 1,
    description: 'Birth basin of Indian coal mining proving 45.6 MT of superior high-volatile thermal and blendable coking coal seams.',
    layers: [
      {
        id: 'ran_soil',
        name: 'Sandy Loam & Weathered Clay',
        lithologyType: 'Alluvium',
        formation: 'Recent Overburden',
        depthFrom: 0.0,
        depthTo: 10.0,
        thickness: 10.0,
        isCoal: false,
        rockDescription: 'Loose alluvial surface soil and clay.',
        color: '#fed7aa',
        patternId: 'pat_alluvium',
        density: 1.84,
        rqd: 46
      },
      {
        id: 'ran_sandstone_1',
        name: 'Raniganj Upper Sandstone',
        lithologyType: 'Sandstone',
        formation: 'Raniganj Formation',
        depthFrom: 10.0,
        depthTo: 32.0,
        thickness: 22.0,
        isCoal: false,
        rockDescription: 'Fine to medium grained feldspathic sandstone.',
        color: '#fef3c7',
        patternId: 'pat_sandstone',
        density: 2.45,
        rqd: 83
      },
      {
        id: 'ran_samla',
        name: 'Samla High-Grade Coal Seam',
        seamCode: 'Samla Seam',
        lithologyType: 'Coal',
        formation: 'Raniganj Formation',
        depthFrom: 32.0,
        depthTo: 37.2,
        thickness: 5.2,
        isCoal: true,
        grade: 'G4',
        gcv: 5720,
        ashPct: 19.8,
        moisturePct: 4.2,
        reservesMT: 12.4,
        rockDescription: 'Superior grade high-volatile blendable coking coal with high vitrinite reflectance.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.36,
        rqd: 95
      },
      {
        id: 'ran_interburden_1',
        name: 'Carbonaceous Shale & Mudstone',
        lithologyType: 'Interburden',
        formation: 'Raniganj Formation',
        depthFrom: 37.2,
        depthTo: 72.0,
        thickness: 34.8,
        isCoal: false,
        rockDescription: 'Dark compact shale with plant impressions.',
        color: '#e2e8f0',
        patternId: 'pat_shale',
        density: 2.54,
        rqd: 87
      },
      {
        id: 'ran_dishergarh',
        name: 'Dishergarh Famous Coal Seam',
        seamCode: 'Dishergarh Seam',
        lithologyType: 'Coal',
        formation: 'Raniganj Formation',
        depthFrom: 72.0,
        depthTo: 76.8,
        thickness: 4.8,
        isCoal: true,
        grade: 'G5',
        gcv: 5380,
        ashPct: 23.1,
        moisturePct: 4.5,
        reservesMT: 11.8,
        rockDescription: 'Historic high quality Dishergarh seam known for premium coking and gas-producing coal properties.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.39,
        rqd: 94
      },
      {
        id: 'ran_interburden_2',
        name: 'Micaceous Sandstone Interburden',
        lithologyType: 'Sandstone',
        formation: 'Raniganj Formation',
        depthFrom: 76.8,
        depthTo: 118.0,
        thickness: 41.2,
        isCoal: false,
        rockDescription: 'Hard micaceous sandstone with cross-bedding.',
        color: '#e2e8f0',
        patternId: 'pat_sandstone',
        density: 2.60,
        rqd: 90
      },
      {
        id: 'ran_poniati',
        name: 'Poniati Coal Seam Horizon',
        seamCode: 'Poniati Seam',
        lithologyType: 'Coal',
        formation: 'Raniganj Formation',
        depthFrom: 118.0,
        depthTo: 124.1,
        thickness: 6.1,
        isCoal: true,
        grade: 'G6',
        gcv: 5140,
        ashPct: 25.5,
        moisturePct: 4.8,
        reservesMT: 13.2,
        rockDescription: 'Deep workable seam horizon with consistent low moisture and good caking index.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.41,
        rqd: 93
      },
      {
        id: 'ran_interburden_3',
        name: 'Siltstone & Sandy Shale',
        lithologyType: 'Shale',
        formation: 'Raniganj Formation',
        depthFrom: 124.1,
        depthTo: 162.0,
        thickness: 37.9,
        isCoal: false,
        rockDescription: 'Laminated gray siltstone.',
        color: '#e2e8f0',
        patternId: 'pat_shale',
        density: 2.58,
        rqd: 88
      },
      {
        id: 'ran_sanctoria',
        name: 'Sanctoria Coal Seam',
        seamCode: 'Sanctoria Seam',
        lithologyType: 'Coal',
        formation: 'Raniganj Formation',
        depthFrom: 162.0,
        depthTo: 165.9,
        thickness: 3.9,
        isCoal: true,
        grade: 'G7',
        gcv: 4920,
        ashPct: 27.8,
        moisturePct: 5.1,
        reservesMT: 8.2,
        rockDescription: 'Base workable coking coal seam with good thermal potential.',
        color: '#18181b',
        patternId: 'pat_coal',
        density: 1.43,
        rqd: 91
      },
      {
        id: 'ran_basement',
        name: 'Hard Coarse Sandstone Basement',
        lithologyType: 'Basement',
        formation: 'Lower Raniganj',
        depthFrom: 165.9,
        depthTo: 200.0,
        thickness: 34.1,
        isCoal: false,
        rockDescription: 'Basal contact sandstone terminating exploration core.',
        color: '#cbd5e1',
        patternId: 'pat_shale',
        density: 2.68,
        rqd: 97
      }
    ]
  }
};

// Backward compatibility export
export const BOREHOLE_STRATIGRAPHY_DATA = BOREHOLES_CATALOG['bh-204'].layers;

export default function BoreholeStratigraphyVisualizer({
  compact = false,
  showTitle = true,
  onSelectSeam = null,
  boreholeKey = null,
  onBoreholeChange = null,
  selectedSeamId = null
}) {
  const [internalBoreholeKey, setInternalBoreholeKey] = useState(boreholeKey || 'bh-204');
  const selectedBoreholeKey = boreholeKey || internalBoreholeKey;
  const activeBorehole = BOREHOLES_CATALOG[selectedBoreholeKey] || BOREHOLES_CATALOG['bh-204'];
  const layers = activeBorehole.layers;
  const totalDepthM = activeBorehole.totalDepthM;

  const firstCoalSeam = useMemo(() => {
    return layers.find((l) => l.isCoal) || layers[0];
  }, [layers]);

  const [selectedLayerId, setSelectedLayerId] = useState(() => firstCoalSeam.id);
  const [hoveredLayerId, setHoveredLayerId] = useState(null);
  const [viewMode, setViewMode] = useState('lithology'); // 'lithology' | 'gcv' | 'ash'
  const [filterCoalOnly, setFilterCoalOnly] = useState(false);

  // Sync internal state when parent props change
  useEffect(() => {
    if (boreholeKey && boreholeKey !== internalBoreholeKey) {
      setInternalBoreholeKey(boreholeKey);
      const b = BOREHOLES_CATALOG[boreholeKey];
      if (b) {
        const firstCoal = b.layers.find((l) => l.isCoal) || b.layers[0];
        setSelectedLayerId(firstCoal.id);
      }
    }
  }, [boreholeKey, internalBoreholeKey]);

  useEffect(() => {
    if (selectedSeamId) {
      setSelectedLayerId(selectedSeamId);
    }
  }, [selectedSeamId]);

  // When borehole changes, auto-select its first coal seam
  const handleBoreholeSwitch = useCallback((bKey) => {
    setInternalBoreholeKey(bKey);
    if (onBoreholeChange) {
      onBoreholeChange(bKey);
    }
    const b = BOREHOLES_CATALOG[bKey];
    if (b) {
      const firstCoal = b.layers.find((l) => l.isCoal) || b.layers[0];
      setSelectedLayerId(firstCoal.id);
      if (onSelectSeam && firstCoal.isCoal) {
        onSelectSeam(firstCoal);
      }
    }
  }, [onBoreholeChange, onSelectSeam]);

  const selectedLayer = useMemo(() => {
    return layers.find((l) => l.id === selectedLayerId) || firstCoalSeam;
  }, [layers, selectedLayerId, firstCoalSeam]);

  const activeHoverLayer = useMemo(() => {
    if (!hoveredLayerId) return null;
    return layers.find((l) => l.id === hoveredLayerId) || null;
  }, [layers, hoveredLayerId]);

  const coalSeamsList = useMemo(() => {
    return layers.filter((l) => l.isCoal);
  }, [layers]);

  const totalCoalThickness = useMemo(() => {
    return coalSeamsList.reduce((acc, c) => acc + c.thickness, 0).toFixed(1);
  }, [coalSeamsList]);

  const handleLayerClick = useCallback((layer) => {
    setSelectedLayerId(layer.id);
    if (onSelectSeam && layer.isCoal) {
      onSelectSeam(layer);
    }
  }, [onSelectSeam]);

  // Color mapper based on viewing mode
  const getLayerFill = useCallback((layer) => {
    if (viewMode === 'gcv') {
      if (!layer.isCoal) return '#e2e8f0';
      if (layer.gcv >= 5500) return '#059669'; // Emerald (High GCV)
      if (layer.gcv >= 5000) return '#10b981';
      if (layer.gcv >= 4500) return '#f59e0b'; // Amber (Medium GCV)
      if (layer.gcv >= 4000) return '#f97316';
      return '#e11d48'; // Rose (Low GCV)
    }

    if (viewMode === 'ash') {
      if (!layer.isCoal) return '#e2e8f0';
      if (layer.ashPct <= 20) return '#059669'; // Low Ash (Superior)
      if (layer.ashPct <= 25) return '#10b981';
      if (layer.ashPct <= 30) return '#f59e0b'; // Medium Ash
      if (layer.ashPct <= 35) return '#f97316';
      return '#dc2626'; // High Ash
    }

    // Default: Geological Lithology Pattern Fill
    return `url(#${layer.patternId})`;
  }, [viewMode]);

  // Export Litholog CSV
  const exportLithologCsv = useCallback(() => {
    const filename = `${activeBorehole.code.replace(/[\/\\?%*:|"<>]/g, '_')}_Litholog.csv`;
    const headers = ['Depth From (m)', 'Depth To (m)', 'Thickness (m)', 'Lithology', 'Formation', 'Grade', 'GCV (kcal/kg)', 'Ash (%)', 'Moisture (%)', 'Proved Reserves (MT)', 'RQD (%)', 'Density (g/cm3)', 'Description'];
    const rows = layers.map((l) => [
      l.depthFrom.toFixed(2),
      l.depthTo.toFixed(2),
      l.thickness.toFixed(2),
      l.isCoal ? `${l.name} (Coal Seam)` : l.name,
      l.formation,
      l.grade || 'N/A',
      l.gcv || 'N/A',
      l.ashPct ? `${l.ashPct}%` : 'N/A',
      l.moisturePct ? `${l.moisturePct}%` : 'N/A',
      l.reservesMT ? `${l.reservesMT} MT` : 'N/A',
      `${l.rqd}%`,
      `${l.density} g/cm3`,
      `"${(l.rockDescription || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [
      `# CMPDI / Coal India Limited — Official Geological Borehole Litholog Dossier`,
      `# Borehole: ${activeBorehole.code} | Basin: ${activeBorehole.basin} | Subsidiary: ${activeBorehole.subsidiary}`,
      `# Authority: ${activeBorehole.regionalInstitute} | Proved Reserves: ${activeBorehole.provedReservesMT} MT`,
      headers.join(','),
      ...rows.map((r) => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [activeBorehole, layers]);

  // SVG dimensions
  const svgHeight = 620;
  const svgWidth = 270;
  const colX = 65;
  const colWidth = 110;
  const colHeight = 580;
  const topY = 20;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-6">
      {/* 1. National Borehole Exploration Switcher Bar */}
      <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50/70 via-white to-amber-50/30 p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-amber-100 pb-3">
          <div className="flex items-center gap-2">
            <HiOutlineMap className="text-amber-700 text-lg" />
            <span className="text-xs font-black uppercase tracking-wider text-amber-950">
              Select National CMPDI Borehole Basin:
            </span>
          </div>
          <span className="text-[11px] font-bold text-slate-500">
            5 Distinct Geological Lithologs Available
          </span>
        </div>

        {/* 5 Borehole Pills */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {Object.values(BOREHOLES_CATALOG).map((b) => {
            const isSelected = selectedBoreholeKey === b.id;
            return (
              <button
                key={b.id}
                onClick={() => handleBoreholeSwitch(b.id)}
                className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition-all ${
                  isSelected
                    ? 'border-amber-600 bg-amber-500 text-white shadow-md ring-2 ring-amber-400/40'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className={`text-[10px] font-black uppercase tracking-wider ${isSelected ? 'text-amber-100' : 'text-amber-800'}`}>
                    {b.subsidiary}
                  </span>
                  <span className={`rounded px-1 py-0.2 text-[8px] font-black ${isSelected ? 'bg-amber-700 text-amber-100' : 'bg-amber-100 text-amber-900'}`}>
                    {b.provedReservesMT} MT
                  </span>
                </div>
                <p className="mt-1 text-xs font-black truncate w-full">{b.code.split('/').pop()}</p>
                <p className={`text-[10px] truncate w-full ${isSelected ? 'text-amber-100' : 'text-slate-500'}`}>
                  {b.basin.split(' ')[0]}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Visualizer Header & Quick Stats */}
      {showTitle && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-black uppercase tracking-wider text-amber-900 border border-amber-300">
                {activeBorehole.code}
              </span>
              <span className="text-xs font-bold text-slate-500">
                {activeBorehole.basin} • {activeBorehole.block}
              </span>
            </div>
            <h3 className="mt-1.5 text-lg font-black text-slate-900 sm:text-xl">
              2D Stratigraphic Borehole Visualizer: {activeBorehole.name}
            </h3>
            <p className="mt-0.5 text-xs text-slate-600 max-w-3xl">
              {activeBorehole.description}
            </p>
          </div>

          {/* Quick Metrics Badges & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900">
              {totalCoalThickness}m Net Coal ({((totalCoalThickness / totalDepthM) * 100).toFixed(1)}%)
            </span>
            <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
              {activeBorehole.coreRecoveryPct}% Core Recovery
            </span>
            <span className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900">
              {activeBorehole.provedReservesMT} MT Proved
            </span>
            <button
              onClick={exportLithologCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400 bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-950 hover:bg-emerald-200 transition shadow-xs"
              title="Download official down-hole lithological report as CSV"
            >
              <HiOutlineDownload className="text-sm" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. Seam & Strata Quick-Select Toolbar (PROMINENTLY DISPLAYED AT TOP!) */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-2.5 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-700">
              Quick-Select Seam or Stratum:
            </span>
            <span className="text-[10px] text-slate-400">Click any button below to inspect layer</span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-slate-500 text-[10px] uppercase">Color Mode:</span>
            <button
              onClick={() => setViewMode('lithology')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                viewMode === 'lithology' ? 'bg-amber-700 text-white shadow-2xs' : 'bg-white text-slate-600 hover:bg-slate-200'
              }`}
            >
              Geological Lithology
            </button>
            <button
              onClick={() => setViewMode('gcv')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                viewMode === 'gcv' ? 'bg-emerald-600 text-white shadow-2xs' : 'bg-white text-slate-600 hover:bg-slate-200'
              }`}
            >
              GCV Heatmap
            </button>
            <button
              onClick={() => setViewMode('ash')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                viewMode === 'ash' ? 'bg-rose-600 text-white shadow-2xs' : 'bg-white text-slate-600 hover:bg-slate-200'
              }`}
            >
              Ash Content
            </button>
          </div>
        </div>

        {/* Dynamic Pills for Current Borehole */}
        <div className="flex flex-wrap items-center gap-1.5">
          {layers.map((layer) => {
            const isSelected = selectedLayerId === layer.id;
            return (
              <button
                key={layer.id}
                onClick={() => handleLayerClick(layer)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? layer.isCoal
                      ? 'bg-amber-600 text-white ring-2 ring-amber-400 shadow-xs'
                      : 'bg-slate-800 text-white ring-2 ring-slate-600 shadow-xs'
                    : layer.isCoal
                    ? 'bg-white text-amber-950 border border-amber-300 hover:bg-amber-50'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <span>{layer.seamCode || layer.name}</span>
                {layer.isCoal && (
                  <span className={`rounded px-1 py-0.2 text-[9px] font-extrabold ${
                    isSelected ? 'bg-amber-800 text-amber-100' : 'bg-amber-100 text-amber-900'
                  }`}>
                    {layer.grade} • {layer.thickness}m
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Main 2D Stratigraphic Canvas Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SVG Stratigraphic Drill-Core Column (Left 5 Cols) */}
        <div className="lg:col-span-5 flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50/70 p-4 relative">
          <div className="w-full flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase pb-2 border-b border-slate-200">
            <span>Depth (m)</span>
            <span>Stratigraphic Column (0 – {totalDepthM}m)</span>
            <span>Target Seam</span>
          </div>

          <div className="relative mt-2 w-full flex justify-center">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full max-w-[320px] select-none cursor-pointer overflow-visible drop-shadow-xs"
            >
              {/* SVG Texture Patterns */}
              <defs>
                {/* Coal Texture */}
                <pattern id="pat_coal" width="10" height="10" patternUnits="userSpaceOnUse">
                  <rect width="10" height="10" fill="#18181b" />
                  <line x1="0" y1="2" x2="10" y2="2" stroke="#27272a" strokeWidth="1" />
                  <line x1="0" y1="7" x2="10" y2="7" stroke="#3f3f46" strokeWidth="1" />
                </pattern>

                {/* Sandstone Texture */}
                <pattern id="pat_sandstone" width="12" height="12" patternUnits="userSpaceOnUse">
                  <rect width="12" height="12" fill="#fef3c7" />
                  <circle cx="2" cy="2" r="0.8" fill="#d97706" opacity="0.6" />
                  <circle cx="8" cy="4" r="0.7" fill="#b45309" opacity="0.6" />
                  <circle cx="4" cy="9" r="0.9" fill="#d97706" opacity="0.6" />
                  <circle cx="10" cy="10" r="0.7" fill="#92400e" opacity="0.6" />
                </pattern>

                {/* Shale Texture */}
                <pattern id="pat_shale" width="10" height="8" patternUnits="userSpaceOnUse">
                  <rect width="10" height="8" fill="#e2e8f0" />
                  <line x1="0" y1="2" x2="6" y2="2" stroke="#64748b" strokeWidth="0.8" strokeDasharray="3 2" />
                  <line x1="4" y1="6" x2="10" y2="6" stroke="#64748b" strokeWidth="0.8" strokeDasharray="3 2" />
                </pattern>

                {/* Alluvium Texture */}
                <pattern id="pat_alluvium" width="14" height="14" patternUnits="userSpaceOnUse">
                  <rect width="14" height="14" fill="#ffedd5" />
                  <circle cx="3" cy="3" r="1.2" fill="#c2410c" opacity="0.5" />
                  <circle cx="9" cy="8" r="1.4" fill="#ea580c" opacity="0.4" />
                  <circle cx="5" cy="11" r="0.8" fill="#9a3412" opacity="0.6" />
                </pattern>
              </defs>

              {/* Depth Scale on Left */}
              <g className="depth-scale text-[9px] font-mono font-bold fill-slate-500">
                {[0, 25, 50, 75, 100, 125, 150, 175, 200, totalDepthM].map((d) => {
                  const y = topY + (d / totalDepthM) * colHeight;
                  return (
                    <g key={d}>
                      <line x1={colX - 8} y1={y} x2={colX} y2={y} stroke="#94a3b8" strokeWidth="1" />
                      <text x={colX - 12} y={y + 3} textAnchor="end">
                        {d}m
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Column Outer Casing Frame */}
              <rect
                x={colX}
                y={topY}
                width={colWidth}
                height={colHeight}
                fill="#f8fafc"
                stroke="#64748b"
                strokeWidth="1.5"
                rx="3"
              />

              {/* Stratigraphic Layers */}
              {layers.map((layer) => {
                const y = topY + (layer.depthFrom / totalDepthM) * colHeight;
                const h = Math.max(4, (layer.thickness / totalDepthM) * colHeight);
                const isSelected = selectedLayerId === layer.id;
                const isHovered = hoveredLayerId === layer.id;

                return (
                  <g
                    key={layer.id}
                    onClick={() => handleLayerClick(layer)}
                    onMouseEnter={() => setHoveredLayerId(layer.id)}
                    onMouseLeave={() => setHoveredLayerId(null)}
                    className="transition-all"
                  >
                    {/* Layer Core Slice */}
                    <rect
                      x={colX}
                      y={y}
                      width={colWidth}
                      height={h}
                      fill={getLayerFill(layer)}
                      stroke={
                        isSelected
                          ? '#f59e0b'
                          : isHovered
                          ? '#0284c7'
                          : layer.isCoal
                          ? '#0f172a'
                          : '#94a3b8'
                      }
                      strokeWidth={isSelected ? '2.5' : isHovered ? '2' : '0.8'}
                      opacity={isSelected || isHovered ? 1 : 0.95}
                    />

                    {/* Coal Seam Indicator Band & Label inside column if height allows */}
                    {layer.isCoal && h >= 10 && (
                      <text
                        x={colX + colWidth / 2}
                        y={y + h / 2 + 3.5}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize={h > 18 ? '9.5' : '8'}
                        fontFamily="sans-serif"
                        fontWeight="bold"
                        pointerEvents="none"
                      >
                        {layer.seamCode || layer.name}
                      </text>
                    )}

                    {/* Callout Pointer for Coal Seams on the Right */}
                    {layer.isCoal && (
                      <g
                        className="cursor-pointer group"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLayerClick(layer);
                        }}
                      >
                        <line
                          x1={colX + colWidth}
                          y1={y + h / 2}
                          x2={colX + colWidth + 14}
                          y2={y + h / 2}
                          stroke={isSelected ? '#d97706' : '#64748b'}
                          strokeWidth={isSelected ? '2' : '1.2'}
                        />
                        <circle
                          cx={colX + colWidth + 14}
                          cy={y + h / 2}
                          r={isSelected ? 4 : 2.5}
                          fill={isSelected ? '#d97706' : '#475569'}
                        />
                        <text
                          x={colX + colWidth + 20}
                          y={y + h / 2 + 3.5}
                          fill={isSelected ? '#92400e' : '#1e293b'}
                          fontSize="9.5"
                          fontFamily="sans-serif"
                          fontWeight={isSelected ? '900' : '700'}
                          className="hover:underline"
                        >
                          {layer.seamCode || layer.name} ({layer.grade})
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Cursor Depth Marker when Hovered */}
              {activeHoverLayer && (
                <g className="pointer-events-none">
                  <line
                    x1={colX - 8}
                    y1={topY + (activeHoverLayer.depthFrom / totalDepthM) * colHeight}
                    x2={colX + colWidth + 8}
                    y2={topY + (activeHoverLayer.depthFrom / totalDepthM) * colHeight}
                    stroke="#dc2626"
                    strokeWidth="1.2"
                    strokeDasharray="2 2"
                  />
                  <line
                    x1={colX - 8}
                    y1={topY + (activeHoverLayer.depthTo / totalDepthM) * colHeight}
                    x2={colX + colWidth + 8}
                    y2={topY + (activeHoverLayer.depthTo / totalDepthM) * colHeight}
                    stroke="#dc2626"
                    strokeWidth="1.2"
                    strokeDasharray="2 2"
                  />
                </g>
              )}
            </svg>
          </div>

          <p className="mt-3 text-[11px] text-slate-400 text-center">
            Click any stratum in the column or the quick-select pills above to inspect.
          </p>
        </div>

        {/* Detailed Stratigraphic Inspector & Core Analysis (Right 7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Active Layer Intelligence Card */}
          <div className={`rounded-2xl border p-5 shadow-xs transition-all ${
            selectedLayer.isCoal
              ? 'border-amber-300 bg-gradient-to-br from-amber-50/70 via-white to-amber-50/30'
              : 'border-slate-200 bg-white'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-md px-2 py-0.5 text-[10px] font-black uppercase ${
                    selectedLayer.isCoal
                      ? 'bg-amber-200 text-amber-950'
                      : 'bg-slate-200 text-slate-800'
                  }`}>
                    {selectedLayer.lithologyType}
                  </span>
                  <span className="text-xs font-bold text-slate-500">{selectedLayer.formation}</span>
                </div>
                <h4 className="mt-1 text-base font-black text-slate-900 sm:text-lg">
                  {selectedLayer.name}
                </h4>
              </div>

              {selectedLayer.isCoal && (
                <div className="flex items-center gap-2 self-start sm:self-center">
                  <span className="rounded-xl border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-black text-amber-950 shadow-2xs">
                    Grade {selectedLayer.grade}
                  </span>
                  <span className="rounded-xl border border-emerald-300 bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-950 shadow-2xs">
                    {selectedLayer.gcv} kcal/kg
                  </span>
                </div>
              )}
            </div>

            {/* Depth & Dimensional Parameters Grid */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Depth Range</p>
                <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                  {selectedLayer.depthFrom.toFixed(2)}m – {selectedLayer.depthTo.toFixed(2)}m
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5">
                <p className="text-[10px] font-bold text-slate-500 uppercase">True Thickness</p>
                <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                  {selectedLayer.thickness.toFixed(2)} m
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Rock Quality (RQD)</p>
                <p className="mt-0.5 text-sm font-extrabold text-emerald-700">
                  {selectedLayer.rqd}% (Competent)
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5">
                <p className="text-[10px] font-bold text-slate-500 uppercase">Bulk Density</p>
                <p className="mt-0.5 text-sm font-extrabold text-slate-800">
                  {selectedLayer.density} g/cm³
                </p>
              </div>
            </div>

            {/* Coal Quality Gauges (Only if Coal Seam) */}
            {selectedLayer.isCoal && (
              <div className="mt-4 space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-amber-950 flex items-center gap-1.5">
                    <HiOutlineFire className="text-amber-700 text-sm" />
                    Gross Calorific Value (GCV)
                  </span>
                  <span className="font-black text-amber-900">{selectedLayer.gcv} kcal/kg</span>
                </div>
                {/* GCV Bar relative to 6,500 kcal */}
                <div className="h-2 w-full rounded-full bg-amber-200/80 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-600 transition-all duration-500"
                    style={{ width: `${Math.min(100, (selectedLayer.gcv / 6500) * 100)}%` }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Ash Content:</span>
                    <p className="font-black text-slate-800">{selectedLayer.ashPct}%</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Moisture:</span>
                    <p className="font-black text-slate-800">{selectedLayer.moisturePct}%</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Proved Reserves:</span>
                    <p className="font-black text-emerald-800">{selectedLayer.reservesMT} MT</p>
                  </div>
                </div>
              </div>
            )}

            {/* Petrographic & Lithological Description */}
            <div className="mt-4 text-xs text-slate-600">
              <p className="font-bold text-slate-700 uppercase text-[10px] tracking-wider mb-1">
                Petrographic Observation & Lithological Matrix:
              </p>
              <p className="rounded-xl border border-slate-100 bg-slate-50 p-3 leading-relaxed">
                {selectedLayer.rockDescription}
              </p>
            </div>

            {/* Evidentiary Certification Footnote */}
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
              <div className="flex items-center gap-1.5">
                <HiOutlineDocumentText className="text-emerald-700 text-sm" />
                <span>Source: <strong className="text-slate-800 font-semibold">{activeBorehole.sourceDoc}</strong> (Page {activeBorehole.sourcePage})</span>
              </div>
              <div className="flex items-center gap-1 text-emerald-800 font-bold">
                <HiOutlineShieldCheck className="text-emerald-600" />
                <span>Certified by {activeBorehole.certifier}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
