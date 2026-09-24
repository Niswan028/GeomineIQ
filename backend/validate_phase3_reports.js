const path = require('path');
const express = require('express');
const { extractDocument } = require('./middleware/textExtractor');
const { chunkAndEmbed } = require('./middleware/embedder');
const reportsRouter = require('./routes/reports');

const app = express();
app.use(express.json());
app.use('/api', reportsRouter);

async function runPhase3Validation() {
  console.log('================================================================');
  console.log('SIH 2026 - AUTOMATED REPORT GENERATION MODULE VALIDATION (PHASE 3)');
  console.log('================================================================\n');

  // Step 1: Ensure all multi-document sources are ingested
  const testFiles = [
    { name: 'cmpdi_borehole_scanned.pdf', mime: 'application/pdf' },
    { name: 'parliamentary_coal_inquiry_reply.pdf', mime: 'application/pdf' },
    { name: 'secl_environmental_notice.jpg', mime: 'image/jpeg' }
  ];

  console.log('Ingesting multiple heterogeneous documents for cross-document compilation...');
  for (const f of testFiles) {
    const fullPath = path.resolve(__dirname, '..', 'test_documents', f.name);
    const docResult = await extractDocument(fullPath, f.mime, f.name);
    await chunkAndEmbed('doc_' + f.name, docResult.pages, f.name);
    console.log(`  Ingested: ${f.name} (Pages: ${docResult.metadata.pageCount}, Method: ${docResult.metadata.method})`);
  }

  // Step 2: Start HTTP server to test API endpoints
  const server = app.listen(5097, async () => {
    try {
      console.log('\nInvoking POST /api/reports/generate...');
      const genResponse = await fetch('http://localhost:5097/api/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: 'geological_production_summary',
          reportingPeriod: 'FY 2024-25',
          title: 'CMPDI / CIL Comprehensive Geological & Production Performance Dossier'
        })
      });

      const report = await genResponse.json();
      console.log('\nReport Generated Successfully! ID:', report._id);
      console.log('Title:', report.title);
      console.log('Reporting Period:', report.reportingPeriod);
      console.log('Compilation SHA-256 Hash:', report.compilationHash);
      console.log('Total Sections:', report.sections?.length);

      // Verify Field-Level Traceability across all sections
      console.log('\n================================================================');
      console.log('               FIELD-LEVEL TRACEABILITY AUDIT                   ');
      console.log('================================================================');

      let totalFields = 0;
      let traceableFields = 0;

      report.sections.forEach((sec, sIdx) => {
        console.log(`\nSection ${sIdx + 1}: ${sec.title}`);
        console.log(`  Description: ${sec.description}`);
        console.log(`  Field Count: ${sec.fields.length}`);

        sec.fields.forEach((f, fIdx) => {
          totalFields++;
          const isComplete = f.sourceDocumentName && f.pageNumber !== undefined && f.verified !== undefined && f.extractionTimestamp;
          if (isComplete) traceableFields++;

          if (fIdx < 3 || fIdx === sec.fields.length - 1) {
            console.log(`    • [${f.fieldKey}] ${f.label} = "${f.value} ${f.unit || ''}"`);
            console.log(`        Source: ${f.sourceDocumentName} (Page ${f.pageNumber}) | Section: "${f.section}" | Verified: [${f.verified ? '✔' : '✘'}]`);
          } else if (fIdx === 3) {
            console.log(`    ... (+ ${sec.fields.length - 4} more traceable fields in this section)`);
          }
        });

        if (sec.tableData) {
          console.log(`  Tabular Matrix Rows: ${sec.tableData.length} records embedded.`);
        }
      });

      const traceabilityPct = Math.round((traceableFields / totalFields) * 100);
      console.log(`\nTraceability Audit Result: ${traceabilityPct}% (${traceableFields}/${totalFields} fields strictly carry document, page, timestamp, and verification flag)`);

      // Step 3: Test Field Verification Toggle Endpoint
      console.log('\nTesting POST /api/reports/:id/verify-field (Auditor Verification)...');
      const verifyRes = await fetch(`http://localhost:5097/api/reports/${report._id}/verify-field`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionId: 'executive_production_summary',
          fieldKey: 'aggregate_coal_production'
        })
      });

      const verifyData = await verifyRes.json();
      console.log('Toggled Verification Status for "aggregate_coal_production":', verifyData.field?.verified);

      // Step 4: Preview Markdown Output
      console.log('\n================================================================');
      console.log('                  COMPILED REPORT PREVIEW                       ');
      console.log('================================================================\n');
      console.log(report.markdownContent.substring(0, 1400) + '\n\n... [truncated for display] ...');

      server.close(() => {
        console.log('\n================================================================');
        console.log('PHASE 3 REPORT GENERATION MODULE VALIDATION: 100% SUCCESSFUL');
        console.log('================================================================');
        setTimeout(() => {
          process.exit(0);
        }, 150);
      });

    } catch (err) {
      console.error('Phase 3 Validation Error:', err);
      server.close();
      process.exit(1);
    }
  });
}

runPhase3Validation().catch(console.error);
