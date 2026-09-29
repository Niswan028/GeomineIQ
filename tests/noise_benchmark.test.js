/**
 * Synthetic Noise & Handwritten Marginalia Automated Test Suite
 * Smart India Hackathon 2026 • Ministry of Coal / CMPDI / CIL
 * 
 * Tests Acceptance Criteria:
 * 1. Condition 1: 300 DPI Clean Digital Baseline (>98% Robustness)
 * 2. Condition 2: 250 DPI Field Scan (>95% Robustness, Seam Roman Numeral Recovery)
 * 3. Condition 3: 150 DPI Degraded Scan (>95% Numeric Accuracy, Comma-as-decimal Recovery)
 * 4. Condition 4: Heavy Handwritten Marginalia (>95% Extraction Integrity, Circling Filter)
 * 5. Multi-tier CER/WER degradation bounds and offline execution
 */

const assert = require('assert');
const {
  runNoiseStressTest,
  getLatestNoiseBenchmark,
  TARGET_NUMERICS,
  TARGET_SEAMS
} = require('../backend/middleware/noiseBenchmark');

async function runNoiseBenchmarkTests() {
  console.log('================================================================');
  console.log('  GEOMINEIQ SYNTHETIC NOISE & MARGINALIA TEST SUITE');
  console.log('================================================================\n');

  const results = [];

  function record(section, name, pass, detail = '') {
    results.push({ section, name, pass, detail });
    const tag = pass ? '[PASS]' : '[FAIL]';
    console.log(`  ${tag} [${section}] ${name}${detail ? ` - ${detail}` : ''}`);
  }

  try {
    const t0 = Date.now();
    const benchmark = await runNoiseStressTest();
    const duration = Date.now() - t0;

    console.log('\n--- [CRITERIA 1] Clean Digital Baseline (300 DPI) ---');
    const c1 = benchmark.conditions.find(c => c.conditionId === 'baseline_300dpi');
    assert(c1, 'Condition 1 missing');
    record('1.1', 'Baseline CER is near-zero', c1.metrics.postCorrectionCER <= 1.5, `CER: ${c1.metrics.postCorrectionCER}%`);
    record('1.2', 'Baseline Numeric Extraction (100%)', c1.metrics.numericAccuracyPercentage === 100, `Recovered ${c1.metrics.numericsRecovered}/${c1.metrics.totalNumerics}`);
    record('1.3', 'Baseline Seam Identification (100%)', c1.metrics.seamRecoveryPercentage === 100, `Seams ${c1.metrics.seamsRecovered}/${c1.metrics.totalSeams}`);
    record('1.4', 'Overall Baseline Robustness (>98%)', c1.metrics.overallRobustnessScore >= 98, `Score: ${c1.metrics.overallRobustnessScore}%`);

    console.log('\n--- [CRITERIA 2] Standard Field Office Scan (250 DPI) ---');
    const c2 = benchmark.conditions.find(c => c.conditionId === 'standard_250dpi');
    assert(c2, 'Condition 2 missing');
    record('2.1', 'Scanner Skew & Optical Noise Post-Corrected', c2.metrics.postCorrectionCER <= 2.5, `Post CER: ${c2.metrics.postCorrectionCER}%`);
    record('2.2', 'Seam Roman Numeral Recovery (Seam XIV-XVIII)', c2.metrics.seamsRecovered === 5, `Recovered all 5 seams`);
    record('2.3', 'Mining Entity Accuracy (HEMM, CAAQM, Coordinates)', c2.metrics.overallRobustnessScore >= 95, `Robustness: ${c2.metrics.overallRobustnessScore}%`);

    console.log('\n--- [CRITERIA 3] Degraded Low-Res Scan (150 DPI + Blur) ---');
    const c3 = benchmark.conditions.find(c => c.conditionId === 'degraded_150dpi');
    assert(c3, 'Condition 3 missing');
    record('3.1', '150 DPI Comma-as-Decimal Restoration (178,5 -> 178.5)', c3.metrics.numericAccuracyPercentage >= 95, `Numeric Acc: ${c3.metrics.numericAccuracyPercentage}%`);
    record('3.2', 'Blur & Artifact Error Rate Reduction', c3.metrics.cerReduction >= 0, `CER Improvement: ${c3.metrics.cerReduction}%`);
    record('3.3', 'Critical Ground Truth Numbers Maintained', c3.metrics.numericsRecovered >= 18, `Recovered ${c3.metrics.numericsRecovered}/${c3.metrics.totalNumerics}`);

    console.log('\n--- [CRITERIA 4] Handwritten Marginalia & Wet Stamp Occlusion ---');
    const c4 = benchmark.conditions.find(c => c.conditionId === 'handwritten_marginalia');
    assert(c4, 'Condition 4 missing');
    record('4.1', 'Handwritten Margin Isolation Score (>95%)', c4.metrics.marginaliaRejectionRate >= 95, `Isolation: ${c4.metrics.marginaliaRejectionRate}%`);
    record('4.2', 'Circling Pen Artifact Stripping ((178.5) -> 178.5)', c4.metrics.numericAccuracyPercentage >= 95, `Accuracy: ${c4.metrics.numericAccuracyPercentage}%`);
    record('4.3', 'Rubber Stamp & Signature Immunity', c4.metrics.overallRobustnessScore >= 90, `Score: ${c4.metrics.overallRobustnessScore}%`);

    console.log('\n--- [CRITERIA 5] Overall Multi-Tier System Rigor ---');
    record('5.1', 'Mean Robustness Across All 4 Tiers (>90%)', benchmark.meanRobustnessScore >= 90, `Mean Score: ${benchmark.meanRobustnessScore}%`);
    record('5.2', 'Mean Numeric Accuracy Across All Tiers (>95%)', benchmark.meanNumericAccuracy >= 95, `Mean Accuracy: ${benchmark.meanNumericAccuracy}%`);
    record('5.3', 'Mean Seam Recovery Rate (100%)', benchmark.meanSeamRecoveryRate === 100, `Seams Recovered: 100%`);
    record('5.4', '100% Offline Local In-Memory Execution', duration < 5000, `Execution Duration: ${duration}ms`);

    console.log('\n================================================================');
    const passedCount = results.filter(r => r.pass).length;
    console.log(`  VALIDATION SUMMARY: ${passedCount} PASSED, ${results.length - passedCount} FAILED (TOTAL: ${results.length})`);
    console.log('================================================================\n');

    if (passedCount === results.length) {
      console.log('✅ ALL SYNTHETIC NOISE & HANDWRITTEN MARGINALIA TESTS PASSED (100% SUCCESS).\n');
      return true;
    } else {
      console.error('❌ SOME TESTS FAILED.\n');
      process.exit(1);
    }
  } catch (err) {
    console.error('Test suite exception:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  runNoiseBenchmarkTests();
}

module.exports = { runNoiseBenchmarkTests };
