const express = require('express');
const router = express.Router();
const {
  compileGeologicalProductionReport,
  getCompiledReports,
  getReportById,
  toggleFieldVerification,
  verifyReportIntegrity
} = require('../middleware/reportCompiler');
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
      documentIds = []
    } = req.body;

    console.log(`[reports] Generating report with template: ${templateId}`);

    const report = await compileGeologicalProductionReport({
      title: title || 'CMPDI / CIL Comprehensive Geological & Production Performance Dossier',
      reportingPeriod,
      documentIds
    });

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

    if (!reports || reports.length === 0) {
      reports = getCompiledReports();
      if (!reports || reports.length === 0) {
        const defaultReport = await compileGeologicalProductionReport({});
        reports = [defaultReport];
      }
    }
    res.json(reports);
  } catch (err) {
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
