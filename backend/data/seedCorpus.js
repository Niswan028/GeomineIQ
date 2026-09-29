// Baseline Seed Corpus for GeoMineIQ / PlantIQ
// Guarantees high-availability grounded RAG & Knowledge Graph on sovereign airgapped or cloud instances

const SEED_DOCUMENTS = [
  {
    _id: 'doc_parliamentary_coal_inquiry_reply.pdf',
    filename: 'parliamentary_coal_inquiry_reply.pdf',
    originalName: 'parliamentary_coal_inquiry_reply.pdf',
    documentType: 'parliamentary_inquiry',
    status: 'verified',
    pageCount: 2,
    processingMethod: 'digital',
    fileHash: 'bc3033d70fe8192a5b6c7d8e9f012345',
    pages: [
      {
        pageNumber: 1,
        section: 'Ministry of Coal Lok Sabha Response',
        text: `GOVERNMENT OF INDIA
MINISTRY OF COAL
LOK SABHA UNSTARRED QUESTION NO. 3412
ANSWERED ON: 12-DEC-2024
SUBJECT: Coal Production and Subsidiary-wise Target vs Actual for FY 2024-25

QUESTION:
(a) Whether Coal India Limited (CIL) subsidiaries met their raw coal production targets in FY 2024-25;
(b) The subsidiary-wise details of target, actual production, percentage achievement, and coal offtake;
(c) The environmental and overburden removal (OBR) performance across subsidiaries.

ANSWER:
MINISTER OF STATE IN THE MINISTRY OF COAL AND MINES
(a) & (b) Coal India Limited (CIL) produced 773.6 Million Tonnes (MT) of raw coal during FY 2024-25 against an annual target of 780.0 MT, achieving 99.18% of the statutory production target. Two subsidiaries, Bharat Coking Coal Limited (BCCL) and Northern Coalfields Limited (NCL), exceeded their assigned annual targets.
South Eastern Coalfields Limited (SECL) recorded actual coal production of 178.5 MT against a target of 182.0 MT (98.08% achievement).
Mahanadi Coalfields Limited (MCL) achieved 206.1 MT against a target of 204.0 MT (101.03% achievement).
The subsidiary-wise performance details are annexed in Annexure - I.`
      },
      {
        pageNumber: 2,
        section: 'Annexure - I Statutory Subsidiary Performance Table',
        text: `ANNEXURE - I
STATEMENT REFERRED TO IN REPLY TO LOK SABHA UNSTARRED QUESTION NO. 3412
SUBSIDIARY-WISE RAW COAL PRODUCTION, TARGET VS ACTUAL, OFFTAKE & OBR (FY 2024-25)

Subsidiary | Target (MT) | Actual (MT) | Achievement (%) | Offtake (MT) | OBR (Mcum)
ECL | 42.0 | 39.8 | 94.76% | 38.5 | 142.3
BCCL | 41.5 | 40.2 | 96.87% | 39.1 | 138.6
CCL | 84.0 | 86.5 | 102.98% | 82.4 | 185.4
NCL | 135.0 | 136.2 | 100.89% | 132.8 | 298.1
WCL | 67.0 | 65.4 | 97.61% | 64.2 | 174.5
SECL | 182.0 | 178.5 | 98.08% | 172.9 | 342.8
MCL | 204.0 | 206.1 | 101.03% | 198.3 | 334.0
NEC | 0.5 | 0.4 | 80.00% | 0.4 | 4.0
TOTAL CIL | 780.0 | 773.6 | 99.18% | 744.7 | 1619.7

Remarks: BCCL, CCL, NCL, and MCL recorded strong production realisations. Total overburden removal (OBR) achieved was 1619.7 Mcum across all opencast blocks.`
      }
    ]
  },
  {
    _id: 'doc_cmpdi_borehole_scanned.pdf',
    filename: 'cmpdi_borehole_scanned.pdf',
    originalName: 'cmpdi_borehole_scanned.pdf',
    documentType: 'borehole_litholog',
    status: 'verified',
    pageCount: 1,
    processingMethod: 'ocr',
    fileHash: 'b786e9d7a7c1409823e5f7a1b2c3d4f8',
    pages: [
      {
        pageNumber: 1,
        section: 'CMPDI RI-II Dhanbad Stratigraphic Litholog',
        text: `CENTRAL MINE PLANNING & DESIGN INSTITUTE LIMITED (CMPDI)
REGIONAL INSTITUTE - II, DHANBAD
GEOLOGICAL BOREHOLE LOG & COAL SEAM DATA

Block: Jharia Coalfield, Sector-VII
Borehole No: CMPDI/JHR/BH-204
Coordinates: 23°47'15" N, 86°24'40" E
Collar Elevation: 218.45 m MSL
Drilling Agency: CMPDI Drill Unit 3
Date Completed: 14-OCT-2024
Total Depth Drilled: 215.80 m
Formation: Barakar Formation (Lower Gondwana)

STRATIGRAPHIC COAL SEAM INTERSECTIONS:
1. Seam-XVIII: Depth 112.40m to 116.05m | Thickness: 3.65m | Ash: 22.6% | Moisture: 4.2% | GCV: 5,020 kcal/kg | Grade: G7
2. Seam-XVII: Depth 131.20m to 134.10m | Thickness: 2.90m | Ash: 25.1% | Moisture: 3.8% | GCV: 4,850 kcal/kg | Grade: G8
3. Seam-XVI: Depth 148.50m to 152.00m | Thickness: 3.50m | Ash: 27.8% | Moisture: 3.5% | GCV: 4,670 kcal/kg | Grade: G8
4. Seam-XV: Depth 160.10m to 163.25m | Thickness: 3.15m | Ash: 29.4% | Moisture: 3.1% | GCV: 4,510 kcal/kg | Grade: G9
5. Seam-XIV: Depth 174.30m to 178.95m | Thickness: 4.65m | Ash: 32.4% | Moisture: 2.8% | GCV: 4,330 kcal/kg | Grade: G9

TOTAL PROVED EXTRACTABLE COAL RESERVES: 2.45 Million Tonnes (MT) in block influence zone.
GEOLOGICAL STRUCTURE: Barakar sandstone, carbonaceous shale partings; dip 6° SW; no major faulting detected in immediate borehole sector.`
      }
    ]
  },
  {
    _id: 'doc_secl_environmental_notice.jpg',
    filename: 'secl_environmental_notice.jpg',
    originalName: 'secl_environmental_notice.jpg',
    documentType: 'environmental_clearance',
    status: 'verified',
    pageCount: 1,
    processingMethod: 'ocr',
    fileHash: 'a56b117edfa39201bc89d7e6f5a4b321',
    pages: [
      {
        pageNumber: 1,
        section: 'Gevra Opencast Project Statutory Audit Notice',
        text: `SOUTH EASTERN COALFIELDS LIMITED (SECL)
GEVRA OPENCAST PROJECT - STATUTORY AUDIT NOTICE

Notice Ref: SECL/GEVRA/ENV/2025/1104
Date: 18-JAN-2025
Subject: Compliance with MoEF&CC Environmental Clearance Conditions & Mining Regulations

STATUTORY AUDIT OBSERVATIONS:
1. Stripping Ratio achieved: 1.48 m3/t against statutory norm of 1.50 m3/t.
2. Heavy Earth Moving Machinery (HEMM) availability recorded at 86.4%.
3. Continuous Ambient Air Quality Monitoring (CAAQM) PM10 level: 78 ug/m3 (well within statutory 100 ug/m3 limit).
4. Water spraying on haul roads: 100% compliance achieved with 12 mobile water tankers deployed.
5. Noise level at boundary: 68 dB(A) (within industrial daytime limit of 75 dB(A)).

MANDATORY ACTION DIRECTIVE:
Complete biological reclamation and plantation over South Dump-3 by 31-MAR-2025. Submit compliance report to Regional Directorate Bilaspur.

Inspected by: Safety & Environment Directorate, Bilaspur.`
      }
    ]
  }
];

module.exports = {
  SEED_DOCUMENTS
};
