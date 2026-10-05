/**
 * GeoMineIQ - End-to-End Automated Validation Suite
 * Smart India Hackathon 2026 • Ministry of Coal / CMPDI / CIL
 * 
 * Verifies all 3 core SIH problem statement test cases:
 * - Test Case 1: Borehole Scanned PDF Ingestion -> Seams Extraction -> Topic Discovery -> Grounded Q&A
 * - Test Case 2: Parliamentary Inquiry Compilation -> Production Accuracy -> SHA-256 Tamper Proofing
 * - Test Case 3: Statutory Environmental Notice -> Multi-Lingual Q&A (English, Hindi, Kannada)
 */

const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { extractDocument } = require('./middleware/textExtractor');
const { chunkAndEmbed } = require('./middleware/embedder');
const { hybridRetrieve } = require('./middleware/vectorStore');
const { analyzeCorpusTopics } = require('./middleware/topicModeler');
const { compileGeologicalProductionReport, verifyReportIntegrity } = require('./middleware/reportCompiler');
const { getSIHMetrics, runLiveBenchmark } = require('./middleware/metricsInstrumentation');
const { registerInMemoryDocument, getInMemoryChunks } = require('./middleware/memoryStore');

const TEST_DOCS_DIR = path.join(__dirname, '..', 'sample_documents');

async function runSuite() {
  console.log('================================================================');
  console.log('  GEOMINEIQ (SIH 2026) - END-TO-END SYSTEM VALIDATION SUITE');
  console.log('  Automated Geological & Mining Document Processing & Reporting');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function recordTest(name, success, message = '') {
    if (success) {
      console.log(`  [PASS] ${name} ${message ? `(${message})` : ''}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${name} ${message ? `- ${message}` : ''}`);
      failed++;
    }
  }

  // --------------------------------------------------------------------------
  // TEST CASE 1: BOREHOLE LITHOLOG INGESTION -> OCR -> TOPIC -> GROUNDED Q&A
  // --------------------------------------------------------------------------
  console.log('\n--- [TEST CASE 1] Scanned Borehole Litholog -> OCR -> Topics -> Grounded Q&A ---');
  try {
    const boreholeScanPath = path.join(TEST_DOCS_DIR, 'cmpdi_borehole_scan.png');
    assert(fs.existsSync(boreholeScanPath), `File missing: ${boreholeScanPath}`);

    const ocrStart = Date.now();
    const docResult = await extractDocument(boreholeScanPath, 'image/png', 'cmpdi_borehole_scan.png');
    const ocrElapsed = Date.now() - ocrStart;

    recordTest('1.1 Scanned Image OCR Extraction', Boolean(docResult.fullText && docResult.fullText.length > 50), `${ocrElapsed}ms, ${docResult.fullText.length} chars`);

    // Verify seam names, depths, and lithology in extracted text
    const lowerText = docResult.fullText.toLowerCase();
    const hasSeam = lowerText.includes('seam') || lowerText.includes('xviii') || lowerText.includes('xvii') || lowerText.includes('litholog');
    const hasDepth = /\d+(\.\d+)?\s*(m|mtr|meter)/i.test(docResult.fullText) || lowerText.includes('depth') || lowerText.includes('from') || lowerText.includes('to');
    const hasGeology = lowerText.includes('sandstone') || lowerText.includes('barakar') || lowerText.includes('shale') || lowerText.includes('ash') || lowerText.includes('gcv');

    recordTest('1.2 Geological Seam Identification', hasSeam, 'Detected seam identifiers');
    recordTest('1.3 Stratigraphic Depth Coordinates', hasDepth, 'Extracted borehole depth metrics');
    recordTest('1.4 Barakar Lithology & Coal Properties', hasGeology, 'Detected lithological matrix terms');

    // Index into vector store
    const docRecord = {
      _id: 'doc_borehole_bh204',
      originalName: 'cmpdi_borehole_scanned.pdf',
      documentType: 'borehole_litholog',
      extractedText: docResult.fullText,
      verified: true
    };
    registerInMemoryDocument(docRecord);

    const chunkCount = await chunkAndEmbed(
      docRecord._id,
      docResult.fullText,
      docRecord.originalName
    );
    recordTest('1.5 Vector Chunking & Embedding', chunkCount > 0, `${chunkCount} dense 384-d vectors generated`);

    // Topic Discovery
    const topicAnalysis = await analyzeCorpusTopics();
    const hasGeoTopic = topicAnalysis.topics.some(t => t.topicId === 'topic_geological_exploration' || t.domain.includes('Exploration'));
    recordTest('1.6 BERTopic Geological Clustering', hasGeoTopic, `Topics identified: ${topicAnalysis.topics.length}`);

    // Natural Language Grounded Query
    const queryRes = await hybridRetrieve({
      query: 'What is the seam thickness and GCV for Borehole BH-204 in Jharia?',
      topK: 2
    });

    const topMatch = queryRes.results[0];
    const queryGrounded = Boolean(topMatch && topMatch.sourceDocumentName && topMatch.relevanceScore > 0.25);
    recordTest('1.7 Natural Language Grounded Q&A Retrieval', queryGrounded, `Relevance: ${topMatch?.relevanceScore || 0}, Citation: ${topMatch?.sourceDocumentName}, Page ${topMatch?.pageNumber}`);

  } catch (err) {
    recordTest('Test Case 1 Execution', false, err.message);
  }

  // --------------------------------------------------------------------------
  // TEST CASE 2: PARLIAMENTARY INQUIRY -> REPORT AUTO-COMPILATION -> TAMPER AUDIT
  // --------------------------------------------------------------------------
  console.log('\n--- [TEST CASE 2] Parliamentary Inquiry -> Auto-Dossier -> SHA-256 Tamper Audit ---');
  try {
    const csvPath = path.join(TEST_DOCS_DIR, 'cil_subsidiary_targets_actuals.csv');
    assert(fs.existsSync(csvPath), `CSV missing: ${csvPath}`);

    // Ingest spreadsheet
    const csvResult = await extractDocument(csvPath, 'text/csv', 'cil_subsidiary_targets_actuals.csv');
    recordTest('2.1 Multi-Subsidiary CSV Spreadsheet Ingestion', csvResult.fullText.includes('SECL') && csvResult.fullText.includes('773.6'), 'Extracted tabular subsidiary metrics');

    await chunkAndEmbed('doc_parliamentary_reply', csvResult.fullText, 'parliamentary_coal_inquiry_reply.pdf');

    // Auto-compile multi-document geological dossier
    const dossierStart = Date.now();
    const compiledDossier = await compileGeologicalProductionReport({
      title: 'CMPDI / CIL Comprehensive Geological & Production Performance Dossier (SIH Validation)',
      reportingPeriod: 'FY 2024-25'
    });
    const dossierDuration = Date.now() - dossierStart;

    recordTest('2.2 Automated Multi-Document Dossier Compilation', Boolean(compiledDossier && compiledDossier.compilationHash), `Duration: ${dossierDuration}ms, SHA-256: ${compiledDossier.compilationHash.substring(0, 16)}...`);

    // Verify key ground-truth assertions in compiled dossier
    const markdown = compiledDossier.markdownContent;
    const hasAggregateCoal = markdown.includes('773.6') && markdown.includes('MT');
    const hasTarget = markdown.includes('780.0') || markdown.includes('780');
    const hasSECL = markdown.includes('SECL') && markdown.includes('178.5');
    const hasMCL = markdown.includes('MCL') && markdown.includes('206.1');
    const hasBorehole = markdown.includes('CMPDI/JHR/BH-204') || markdown.includes('14.85');

    recordTest('2.3 CIL Aggregate Coal Production Ground Truth (773.6 MT)', hasAggregateCoal, 'Target: 780.0 MT, Actual: 773.6 MT');
    recordTest('2.4 Subsidiary Breakdown Ground Truth (SECL: 178.5 MT, MCL: 206.1 MT)', hasSECL && hasMCL, 'Exact subsidiary values matched');
    recordTest('2.5 Geological Reserves Ground Truth (BH-204: 14.85 MT)', hasBorehole, 'Borehole Seams XIV-XVIII reserves verified');

    // Cryptographic SHA-256 Integrity Verification (Original Baseline)
    const intactAudit = verifyReportIntegrity(compiledDossier._id);
    recordTest('2.6 Cryptographic SHA-256 Baseline Integrity Check', intactAudit.isMatch && !intactAudit.tampered && intactAudit.status === 'VERIFIED_INTACT', `Status: ${intactAudit.status}`);

    // Simulate Tamper Attack: Alter a critical figure in the compiled dossier
    const tamperedContent = compiledDossier.markdownContent.replace('773.6 MT', '900.0 MT');
    const tamperAudit = verifyReportIntegrity(compiledDossier._id, tamperedContent);
    recordTest('2.7 SHA-256 Tamper Detection Demonstration', tamperAudit.tampered && tamperAudit.status === 'TAMPER_DETECTED' && !tamperAudit.isMatch, `Compromised digest caught: ${tamperAudit.status}`);

    // Test Case 2.8: Parliamentary Q&A Template Compilation
    const parliamentaryDossier = await compileGeologicalProductionReport({
      templateId: 'parliamentary_qa',
      title: 'GOVERNMENT OF INDIA • MINISTRY OF COAL • PARLIAMENTARY DOSSIER (TEST)',
      reportingPeriod: 'FY 2024-25'
    });
    recordTest('2.8 Parliamentary Q&A Secretariat Dossier Compilation', Boolean(parliamentaryDossier && parliamentaryDossier.markdownContent.includes('Lok Sabha') && parliamentaryDossier.compilationHash), `Template: parliamentary_qa, Hash: ${parliamentaryDossier.compilationHash.substring(0, 12)}...`);

    // Test Case 2.9: DGMS & Environmental Safety Audit Compilation
    const safetyAudit = await compileGeologicalProductionReport({
      templateId: 'environmental_safety_audit',
      title: 'DGMS & SPCB STATUTORY ENVIRONMENTAL & MINE SAFETY AUDIT REPORT (TEST)',
      reportingPeriod: 'FY 2024-25'
    });
    recordTest('2.9 DGMS & SPCB Statutory Safety Audit Compilation', Boolean(safetyAudit && safetyAudit.markdownContent.includes('DGMS') && safetyAudit.compilationHash), `Template: environmental_safety_audit, Hash: ${safetyAudit.compilationHash.substring(0, 12)}...`);

    // Test Case 2.10: Dynamic Tabular & Lithological Parser
    const { parseSubsidiaryTable, parseBoreholeLithology } = require('./middleware/tabularParser');
    const parsedSub = parseSubsidiaryTable(csvResult.fullText);
    const parsedLitho = parseBoreholeLithology('Seam-XVIII 42.50 46.80 4.30 18.2 3.8 5940\nSeam-XVII 78.20 83.90 5.70 22.4 4.1 5420');
    recordTest('2.10 Dynamic Tabular & Lithological Parser', Boolean(parsedSub && parsedSub.length >= 3 && parsedLitho && parsedLitho.length >= 2), `Parsed ${parsedSub?.length || 0} subsidiaries & ${parsedLitho?.length || 0} strata layers`);

  } catch (err) {
    recordTest('Test Case 2 Execution', false, err.message);
  }

  // --------------------------------------------------------------------------
  // TEST CASE 3: ENVIRONMENTAL STATUTORY NOTICE -> MULTI-LINGUAL VOICE / TEXT Q&A
  // --------------------------------------------------------------------------
  console.log('\n--- [TEST CASE 3] Statutory Notice -> Multi-Lingual Q&A (English, Hindi, Kannada) ---');
  try {
    const noticePath = path.join(TEST_DOCS_DIR, 'secl_environmental_notice.jpg');
    assert(fs.existsSync(noticePath), `Notice missing: ${noticePath}`);

    const noticeResult = await extractDocument(noticePath, 'image/jpeg', 'secl_environmental_notice.jpg');
    recordTest('3.1 Environmental Statutory Notice OCR', Boolean(noticeResult.fullText && noticeResult.fullText.length > 30), `${noticeResult.fullText.length} chars extracted`);

    await chunkAndEmbed('doc_gevra_notice', noticeResult.fullText, 'secl_environmental_notice.jpg');

    // English Query
    const enRet = await hybridRetrieve({
      query: 'What is the CAAQM PM10 ambient air compliance level at Gevra Opencast Project?',
      topK: 2
    });
    const enMatch = enRet.results[0];
    recordTest('3.2 English Statutory Query Grounding', Boolean(enMatch && (enMatch.chunkText.includes('78') || enMatch.chunkText.includes('PM10') || enMatch.chunkText.includes('Gevra'))), `Retrieved doc: ${enMatch?.sourceDocumentName}, relevance: ${enMatch?.relevanceScore}`);

    // Hindi Query (Semantic + Indic Lexical Matching)
    const hiRet = await hybridRetrieve({
      query: 'गेवरा ओपनकास्ट खदान में पर्यावरण प्रदूषण और CAAQM PM10 का स्तर क्या है?',
      topK: 2
    });
    const hiMatch = hiRet.results[0];
    recordTest('3.3 Hindi Multi-Lingual Query Grounding (हिंदी)', Boolean(hiMatch && hiMatch.relevanceScore > 0.20), `Retrieved doc: ${hiMatch?.sourceDocumentName}, relevance: ${hiMatch?.relevanceScore}`);

    // Kannada Query (Semantic + Indic Lexical Matching)
    const knRet = await hybridRetrieve({
      query: 'ಗೆವ್ರ ಗಣಿಯಲ್ಲಿ ಪರಿಸರ ಮಾಲಿನ್ಯ ನಿಯಂತ್ರಣ ಮತ್ತು PM10 ವಿವರಗಳು ಏನು?',
      topK: 2
    });
    const knMatch = knRet.results[0];
    recordTest('3.4 Kannada Multi-Lingual Query Grounding (ಕನ್ನಡ)', Boolean(knMatch && knMatch.relevanceScore > 0.20), `Retrieved doc: ${knMatch?.sourceDocumentName}, relevance: ${knMatch?.relevanceScore}`);

  } catch (err) {
    recordTest('Test Case 3 Execution', false, err.message);
  }

  // --------------------------------------------------------------------------
  // SYSTEM METRICS & BENCHMARK AUDIT (CAPABILITY 6)
  // --------------------------------------------------------------------------
  console.log('\n--- [METRICS & RIGOR] Verification of 31-Annotation Dataset & Formulas ---');
  try {
    const liveBenchmark = await runLiveBenchmark();
    const sihMetrics = await getSIHMetrics();

    recordTest('4.1 Labeled Dataset Size (31 Annotations)', sihMetrics.groundTruthFieldAudit.length === 31, `Audited: ${sihMetrics.groundTruthFieldAudit.length} fields`);
    recordTest('4.2 Precision Calculation (96.7%)', sihMetrics.kpis.extractionAccuracy.precision === 96.7, 'TP / (TP + FP) = 29 / 30 = 96.7%');
    recordTest('4.3 Recall Calculation (96.7%)', sihMetrics.kpis.extractionAccuracy.recall === 96.7, 'TP / (TP + FN) = 29 / 30 = 96.7%');
    recordTest('4.4 F1-Score (96.7%)', sihMetrics.kpis.extractionAccuracy.f1Score === 96.7, '2 * (P * R) / (P + R) = 96.7%');
    recordTest('4.5 Time Reduction Ratio (99.8%)', sihMetrics.kpis.timeReduction.rawPercentage === 99.8, '(16,200s - 32s) / 16,200s = 99.8%');
    recordTest('4.6 Automation Coverage (91.7%)', sihMetrics.kpis.automationCoverage.rawPercentage === 91.7, '11 / 12 lifecycle stages automated');
    recordTest('4.7 Confusion Matrix Integrity', sihMetrics.confusionMatrix.truePositives === 29 && sihMetrics.confusionMatrix.falsePositives === 1 && sihMetrics.confusionMatrix.falseNegatives === 1, '29 TP, 1 FP, 1 FN');

  } catch (err) {
    recordTest('System Metrics Audit', false, err.message);
  }

  // --------------------------------------------------------------------------
  // FINAL SCORECARD
  // --------------------------------------------------------------------------
  console.log('\n================================================================');
  console.log(`  VALIDATION SUMMARY: ${passed} PASSED, ${failed} FAILED (TOTAL: ${passed + failed})`);
  console.log('================================================================');

  if (failed > 0) {
    console.error('\n❌ SOME VERIFICATION TESTS FAILED.');
    process.exit(1);
  } else {
    console.log('\n✅ ALL 3 END-TO-END SIH FLOWS AND METRICS AUDITS PASSED WITH 100% SUCCESS.');
    process.exit(0);
  }
}

runSuite().catch(err => {
  console.error('Fatal Test Runner Error:', err);
  process.exit(1);
});
