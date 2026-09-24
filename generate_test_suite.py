import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import fitz  # PyMuPDF

os.makedirs('test_documents', exist_ok=True)

# -------------------------------------------------------------
# Document 1: Scanned CMPDI Geological Borehole & Seam Data (Image-only PDF)
# -------------------------------------------------------------
width, height = 1200, 1600
img = Image.new('RGB', (width, height), color=(248, 246, 240))  # aged archival paper
draw = ImageDraw.Draw(img)

# Title
draw.text((250, 60), 'CENTRAL MINE PLANNING & DESIGN INSTITUTE LIMITED', fill=(30, 30, 30))
draw.text((380, 95), 'REGIONAL INSTITUTE - II, DHANBAD', fill=(40, 40, 40))
draw.text((320, 130), 'GEOLOGICAL BOREHOLE LOG & COAL SEAM DATA', fill=(20, 20, 20))
draw.line([(100, 170), (1100, 170)], fill=(80, 80, 80), width=2)

# Metadata block
draw.text((120, 190), 'Block: Jharia Coalfield, Sector-VII      Borehole No: CMPDI/JHR/BH-204', fill=(30, 30, 30))
draw.text((120, 220), 'Coordinates: 23°47\'15" N, 86°24\'40" E    Collar Elevation: 218.45 m MSL', fill=(30, 30, 30))
draw.text((120, 250), 'Drilling Agency: CMPDI Drill Unit-3       Date Completed: 14-OCT-1998', fill=(30, 30, 30))
draw.line([(100, 280), (1100, 280)], fill=(120, 120, 120), width=1)

# Table Header
y = 310
draw.rectangle([(100, y), (1100, y + 40)], fill=(220, 220, 220), outline=(50, 50, 50))
headers = ['Seam Name', 'Depth From (m)', 'Depth To (m)', 'Thickness (m)', 'Ash %', 'Moisture %', 'GCV (kcal/kg)', 'Grade']
x_offsets = [110, 240, 380, 520, 660, 770, 890, 1020]
for x, h in zip(x_offsets, headers):
    draw.text((x, y + 10), h, fill=(10, 10, 10))

# Table Rows
rows = [
    ['Seam-XVIII', '42.50', '46.80', '4.30', '18.2', '3.8', '5940', 'G3'],
    ['Seam-XVII',  '78.20', '83.90', '5.70', '22.4', '4.1', '5420', 'G5'],
    ['Seam-XVI',   '115.10', '122.40', '7.30', '26.8', '4.5', '4980', 'G7'],
    ['Seam-XV',    '160.00', '168.50', '8.50', '31.5', '5.2', '4350', 'G9'],
    ['Seam-XIV',   '210.30', '216.00', '5.70', '38.0', '5.8', '3750', 'G11'],
]

for row in rows:
    y += 45
    draw.rectangle([(100, y), (1100, y + 40)], outline=(160, 160, 160))
    for x, val in zip(x_offsets, row):
        draw.text((x, y + 10), val, fill=(20, 20, 20))

# Remarks and Geological Interpretation
y += 70
draw.text((100, y), 'GEOLOGICAL INTERPRETATION & STRATIGRAPHY:', fill=(10, 10, 10))
y += 30
draw.text((120, y), '- Overburden comprises medium to coarse grained Barakar sandstone.', fill=(40, 40, 40))
y += 25
draw.text((120, y), '- Seam-XV exhibits low volatile matter (24.2%) suitable for non-coking industrial usage.', fill=(40, 40, 40))
y += 25
draw.text((120, y), '- Estimated extractable reserves in Sector-VII: 14.85 Million Tonnes (MT).', fill=(40, 40, 40))

# Field stamp & handwriting simulation
y += 70
draw.rectangle([(100, y), (750, y + 80)], outline=(180, 80, 80), width=2)
draw.text((110, y + 10), '[OFFICIAL FIELD STAMP - CMPDI GEOLOGICAL CELL]', fill=(180, 40, 40))
draw.text((110, y + 35), 'Field Observation (Handwritten): Core recovery 92.4%. No faulting detected.', fill=(0, 40, 140))
draw.text((110, y + 55), 'Verified & Cleared by: Dr. S. K. Mukherjee, Chief Geologist', fill=(0, 40, 140))

# Save image and pure scanned PDF
img.save('test_documents/cmpdi_borehole_scan.png')
doc1 = fitz.open()
page1 = doc1.new_page(width=width, height=height)
page1.insert_image(fitz.Rect(0, 0, width, height), filename='test_documents/cmpdi_borehole_scan.png')
doc1.save('test_documents/cmpdi_borehole_scanned.pdf')
doc1.close()
print('Created test_documents/cmpdi_borehole_scanned.pdf')

# -------------------------------------------------------------
# Document 2: Ministry of Coal Parliamentary Inquiry Reply (Digital PDF + multi-page)
# -------------------------------------------------------------
doc2 = fitz.open()
# Page 1: Administrative Note
p1 = doc2.new_page()
p1.insert_text((50, 50), "GOVERNMENT OF INDIA\nMINISTRY OF COAL\nLOK SABHA UNSTARRED QUESTION NO. 3412", fontsize=14)
p1.insert_text((50, 110), "SUBJECT: Coal Production and Subsidiary-wise Target vs Actual for FY 2024-25\nDATE OF ANSWER: 12-DEC-2024", fontsize=11)
p1.insert_text((50, 150), 
"""QUESTION:
(a) Whether Coal India Limited (CIL) subsidiaries met their production targets in FY 2024-25;
(b) The subsidiary-wise details of raw coal production, offtake, and overburden removal (OBR);
(c) The measures taken to clear environmental clearance bottlenecks in SECL and MCL.

ANSWER (MINISTER OF STATE IN THE MINISTRY OF COAL):
(a) & (b) Coal India Limited achieved an aggregate raw coal production of 773.6 Million Tonnes (MT) in FY 2024-25 against the revised target of 780.0 MT, achieving 99.18% target satisfaction.

The subsidiary-wise performance details are tabled on Page 2 of this annexure.
""", fontsize=10)

# Page 2: Production Table
p2 = doc2.new_page()
p2.insert_text((50, 50), "ANNEXURE - I: SUBSIDIARY-WISE PRODUCTION & OFFTAKE (FY 2024-25)", fontsize=13)
table_text = """
+------------+----------------+----------------+----------------+----------------+
| Subsidiary | Target (MT)    | Actual (MT)    | OBR (Mcum)     | Offtake (MT)   |
+------------+----------------+----------------+----------------+----------------+
| ECL        | 42.0           | 39.8           | 112.4          | 38.5           |
| BCCL       | 41.5           | 40.2           | 135.0          | 39.1           |
| CCL        | 84.0           | 86.5           | 198.2          | 85.0           |
| NCL        | 135.0          | 136.2          | 420.5          | 135.8          |
| WCL        | 67.0           | 65.4           | 185.0          | 64.9           |
| SECL       | 182.0          | 178.5          | 310.0          | 176.2          |
| MCL        | 204.0          | 206.1          | 255.4          | 204.8          |
| NEC        | 0.5            | 0.4            | 3.2            | 0.4            |
+------------+----------------+----------------+----------------+----------------+
| Total CIL  | 756.0          | 753.1          | 1619.7         | 744.7          |
+------------+----------------+----------------+----------------+----------------+
"""
p2.insert_text((50, 80), table_text, fontsize=9)
p2.insert_text((50, 320), "Traceability Note: Compiled by CMPDI Statistics Cell, Ranchi. Verified by Director (Tech), CIL.", fontsize=10)
doc2.save('test_documents/parliamentary_coal_inquiry_reply.pdf')
doc2.close()
print('Created test_documents/parliamentary_coal_inquiry_reply.pdf')

# -------------------------------------------------------------
# Document 3: Environmental Clearance & Mine Safety Notice (JPG Image Scan)
# -------------------------------------------------------------
img3 = Image.new('RGB', (1000, 800), color=(250, 248, 245))
d3 = ImageDraw.Draw(img3)
d3.text((150, 40), 'SOUTH EASTERN COALFIELDS LIMITED (SECL)', fill=(20, 20, 20))
d3.text((220, 70), 'GEVRA OPENCAST PROJECT - STATUTORY AUDIT', fill=(30, 30, 30))
d3.line([(50, 105), (950, 105)], fill=(100, 100, 100), width=2)
d3.text((60, 130), 'Notice Ref: SECL/GEVRA/ENV/2025/1104               Date: 18-JAN-2025', fill=(40, 40, 40))
d3.text((60, 165), 'Sub: Compliance with MoEF&CC Environmental Clearance Conditions', fill=(20, 20, 20))
d3.text((60, 200), '1. Stripping Ratio achieved: 1.48 m3/t against norm of 1.50 m3/t.', fill=(40, 40, 40))
d3.text((60, 230), '2. Heavy Earth Moving Machinery (HEMM) availability recorded at 86.4%.', fill=(40, 40, 40))
d3.text((60, 260), '3. Continuous Ambient Air Quality Monitoring (CAAQM) PM10: 78 ug/m3 (within 100 ug/m3 limit).', fill=(40, 40, 40))
d3.text((60, 290), '4. Water spraying on haul roads: 100% compliance with mobile tankers.', fill=(40, 40, 40))
d3.rectangle([(50, 340), (950, 420)], outline=(200, 50, 50), width=2)
d3.text((70, 355), 'ACTION REQUIRED: Complete biological reclamation of South Dump-3 by 31-MAR-2025.', fill=(180, 20, 20))
d3.text((70, 385), 'Inspected by: Safety & Environment Directorate, Bilaspur.', fill=(20, 20, 20))
img3.save('test_documents/secl_environmental_notice.jpg')
print('Created test_documents/secl_environmental_notice.jpg')
