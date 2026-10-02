const express = require('express');
const router = express.Router();
const {
  compileGeologicalProductionReport,
  compileParliamentaryInquiryReport,
  getCompiledReports,
  getReportById,
  toggleFieldVerification,
  verifyReportIntegrity
} = require('../middleware/reportCompiler');
const {
  getCrossDocumentReconciliation,
  resolveDiscrepancy
} = require('../middleware/reconciliationEngine');
const Report = require('../models/Report');

/**
 * GET /api/reports/templates
 * List available standard report templates.
 */
router.get('/reports/templates', (req, res) => {
  res.json([
    {
      templateId: 'geological_production_summary',
      name: 'CMPDI / CIL Comprehensive Geological & Production Performance Dossier',
      description: 'Standard Ministry of Coal template consolidating national coal yield, subsidiary-wise metrics, stratigraphic borehole lithology, and environmental compliance.',
      requiredDomains: ['Production & Offtake', 'Geological Lithology', 'Environmental Compliance'],
      sectionsCount: 4,
      isDefault: true
    },
    {
      templateId: 'parliamentary_starred_question',
      name: 'Lok Sabha / Rajya Sabha Starred Parliamentary Inquiry Q&A Format',
      description: 'Official Government of India Secretariat format: (a) Question by MP, (b) Statement by Minister of Coal laid on the Table of the House, (c) Annexures I–III with primary source citations.',
      requiredDomains: ['Parliamentary Secretariat', 'Production Targets', 'Exploration Reserves', 'Environmental Directives'],
      sectionsCount: 4,
      isDefault: false
    }
  ]);
});

/**
 * POST /api/reports/generate
 * Compile multi-document structured report.
 */
router.post('/reports/generate', async (req, res) => {
  try {
    const {
      title,
      reportingPeriod = 'FY 2024-25',
      templateId = 'geological_production_summary',
      houseOfParliament = 'Lok Sabha',
      questionNumber = '142',
      sittingDate = '12.02.2025',
      subject,
      questionBy,
      answeredBy,
      documentIds = []
    } = req.body;

    console.log(`[reports] Generating report with template: ${templateId}`);

    let report;
    if (templateId === 'parliamentary_starred_question') {
      report = await compileParliamentaryInquiryReport({
        title,
        houseOfParliament,
        questionNumber,
        sittingDate,
        reportingPeriod,
        subject,
        questionBy,
        answeredBy,
        documentIds
      });
    } else {
      report = await compileGeologicalProductionReport({
        title: title || 'CMPDI / CIL Comprehensive Geological & Production Performance Dossier',
        reportingPeriod,
        documentIds
      });
    }

    res.status(201).json(report);
  } catch (err) {
    console.error('[reports] Error generating report:', err);
    res.status(500).json({ error: err.message });
  }
});

const mongoose = require('mongoose');

/**
 * GET /api/reports
 * Fetch list of generated reports.
 */
router.get('/reports', async (req, res) => {
  try {
    let reports = [];
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        reports = await Report.find().sort({ createdAt: -1 }).maxTimeMS(1500);
      } catch (e) {}
    }

    if (!reports || reports.length < 2) {
      reports = getCompiledReports();
      if (!reports || reports.length < 2) {
        await compileGeologicalProductionReport({});
        await compileParliamentaryInquiryReport({});
        await compileGeologicalProductionReport({
          documentIds: ['doc_parliamentary_coal_inquiry_reply.pdf']
        });
        await compileGeologicalProductionReport({
          documentIds: ['doc_cmpdi_borehole_scanned.pdf']
        });
        await compileGeologicalProductionReport({
          documentIds: ['doc_secl_environmental_notice.jpg']
        });
        reports = getCompiledReports();
      }
    }
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/reports/reconciliation
 * Analyzes cross-document figures and returns discrepancy / reconciliation matrix.
 */
router.get('/reports/reconciliation', async (req, res) => {
  try {
    const data = await getCrossDocumentReconciliation();
    res.json(data);
  } catch (err) {
    console.error('[reports/reconciliation] Error fetching reconciliation:', err.message);
    res.status(500).json({ error: 'Failed to compute cross-document reconciliation', details: err.message });
  }
});

/**
 * POST /api/reports/reconciliation/resolve
 * Resolves a flagged discrepancy with auditor credentials and rationale.
 */
router.post('/reports/reconciliation/resolve', (req, res) => {
  try {
    const { anomalyId, resolvedBy, comment } = req.body;
    if (!anomalyId) {
      return res.status(400).json({ error: 'anomalyId is required' });
    }

    const resolution = resolveDiscrepancy(anomalyId, resolvedBy, comment);
    if (!resolution) {
      return res.status(404).json({ error: 'Anomaly not found' });
    }

    res.json({
      message: 'Discrepancy successfully resolved and certified',
      resolution
    });
  } catch (err) {
    console.error('[reports/reconciliation/resolve] Error resolving anomaly:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/reports/:id
 * Fetch single report by ID.
 */
router.get('/reports/:id', async (req, res) => {
  try {
    let report = null;
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        report = await Report.findById(req.params.id).maxTimeMS(1500);
      } catch (e) {}
    }

    if (!report) {
      report = getReportById(req.params.id);
    }

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/reports/:id/verify-field
 * Toggle the verified/unverified status of a field.
 */
router.post('/reports/:id/verify-field', async (req, res) => {
  try {
    const { sectionId, fieldKey } = req.body;
    if (!sectionId || !fieldKey) {
      return res.status(400).json({ error: 'sectionId and fieldKey are required' });
    }

    const updatedField = toggleFieldVerification(req.params.id, sectionId, fieldKey);
    if (!updatedField) {
      return res.status(404).json({ error: 'Field or report not found' });
    }

    res.json({
      message: 'Field verification status updated',
      field: updatedField
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/reports/:id/verify-integrity
 * Verifies the cryptographic SHA-256 integrity of the compiled dossier.
 * Accepts optional { tamperedContent } to simulate tamper-detection.
 */
router.post('/reports/:id/verify-integrity', (req, res) => {
  try {
    const { tamperedContent } = req.body;
    const result = verifyReportIntegrity(req.params.id, tamperedContent);
    if (!result) {
      return res.status(404).json({ error: 'Report not found' });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
