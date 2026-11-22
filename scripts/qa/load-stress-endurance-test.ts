/**
 * Load, Stress, and Endurance Concurrency Runner
 * Evaluates concurrency scaling, stress burst capacity, and memory stability
 */
async function runConcurrencySuites() {
  const fetch = globalThis.fetch;
  const BASE_URL = 'http://localhost:5000/api/v1';

  async function executeWorkload(totalRequests: number, concurrency: number, label: string) {
    const urls = [
      `${BASE_URL}/catalog/categories`,
      `${BASE_URL}/shops`,
      `${BASE_URL}/products`,
    ];

    let completed = 0;
    let failed = 0;
    const latencies: number[] = [];

    const startTime = performance.now();

    async function worker() {
      while (completed + failed < totalRequests) {
        const reqIdx = completed + failed;
        if (reqIdx >= totalRequests) break;
        const targetUrl = urls[reqIdx % urls.length];
        const reqStart = performance.now();
        try {
          const res = await fetch(targetUrl);
          await res.text();
          if (res.status >= 200 && res.status < 400) {
            completed++;
          } else {
            failed++;
          }
          latencies.push(performance.now() - reqStart);
        } catch {
          failed++;
        }
      }
    }

    const workers = Array.from({ length: concurrency }, () => worker());
    await Promise.all(workers);

    const totalDurationMs = performance.now() - startTime;
    latencies.sort((a, b) => a - b);

    const avg = latencies.reduce((s, l) => s + l, 0) / (latencies.length || 1);
    const p50 = latencies[Math.floor(latencies.length * 0.5)] || 0;
    const p95 = latencies[Math.floor(latencies.length * 0.95)] || 0;
    const p99 = latencies[Math.floor(latencies.length * 0.99)] || 0;
    const rps = Math.round((completed / (totalDurationMs / 1000)));

    return {
      label,
      totalRequests,
      concurrency,
      completed,
      failed,
      durationMs: Math.round(totalDurationMs),
      rps,
      avgMs: Math.round(avg),
      p50Ms: Math.round(p50),
      p95Ms: Math.round(p95),
      p99Ms: Math.round(p99),
    };
  }

  // Memory baseline
  const memBefore: any = await fetch('http://localhost:5000/health').then(r => r.json());

  // 1. Load Test: 100 requests, concurrency 10
  const loadResult = await executeWorkload(100, 10, 'Phase 8: Normal Peak Load (10 Concurrency)');

  // 2. Stress Test: 200 requests, concurrency 25
  const stressResult = await executeWorkload(200, 25, 'Phase 9: Stress Burst (25 Concurrency)');

  // 3. Endurance Test: 300 requests sustained
  const enduranceResult = await executeWorkload(300, 15, 'Phase 10: Endurance Traffic Loop');

  // Memory post-test
  const memAfter: any = await fetch('http://localhost:5000/health').then(r => r.json());

  const summary = {
    loadTest: loadResult,
    stressTest: stressResult,
    enduranceTest: enduranceResult,
    memoryAnalysis: {
      heapBeforeMB: memBefore.memoryUsageMB,
      heapAfterMB: memAfter.memoryUsageMB,
      heapDeltaMB: memAfter.memoryUsageMB - memBefore.memoryUsageMB,
      isLeaking: (memAfter.memoryUsageMB - memBefore.memoryUsageMB) > 50,
    },
  };

  console.log('CONCURRENCY_SUITE_RESULTS_START');
  console.log(JSON.stringify(summary, null, 2));
  console.log('CONCURRENCY_SUITE_RESULTS_END');
}

runConcurrencySuites();
