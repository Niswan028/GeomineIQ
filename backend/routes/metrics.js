const express = require('express');
const { getSIHMetrics, runLiveBenchmark } = require('../middleware/metricsInstrumentation');
const { getLatestNoiseBenchmark, runNoiseStressTest } = require('../middleware/noiseBenchmark');

const router = express.Router();

/**
 * GET /api/metrics/sih
 * Returns empirically measured SIH 2026 performance KPIs:
 * 1. Report preparation time reduction (%)
 * 2. Field-level extraction & report accuracy (%)
 * 3. Repetitive workflow automation coverage (%)
 */
router.get('/metrics/sih', async (req, res) => {
  try {
    const metrics = await getSIHMetrics();
    res.json(metrics);
  } catch (error) {
    console.error('[metrics.js] Error fetching SIH metrics:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/metrics/benchmark
 * Triggers a live compilation benchmark run to measure execution duration in real-time
 */
router.post('/metrics/benchmark', async (req, res) => {
  try {
    const result = await runLiveBenchmark();
    res.json({
      success: true,
      message: 'Live benchmark completed successfully',
      benchmark: result
    });
  } catch (error) {
    console.error('[metrics.js] Error running benchmark:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/metrics/noise-benchmark
 * Fetches latest synthetic noise & handwritten marginalia OCR stress-test results.
 */
router.get('/metrics/noise-benchmark', async (req, res) => {
  try {
    const benchmark = await getLatestNoiseBenchmark();
    res.json(benchmark);
  } catch (error) {
    console.error('[metrics.js] Error fetching noise benchmark:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/metrics/noise-benchmark/run
 * Triggers a live execution of the synthetic noise stress-test suite across 4 degradation tiers.
 */
router.post('/metrics/noise-benchmark/run', async (req, res) => {
  try {
    const benchmark = await runNoiseStressTest();
    res.json({
      success: true,
      message: 'Synthetic noise & handwritten marginalia stress test completed successfully',
      benchmark
    });
  } catch (error) {
    console.error('[metrics.js] Error executing noise stress test:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
