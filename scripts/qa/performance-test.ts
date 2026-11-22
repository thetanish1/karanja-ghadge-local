/**
 * Performance & Latency Benchmarking Suite
 * Measures API response times, percentiles (p50, p95, p99), throughput, and client bundle metrics.
 */
import fs from 'fs';
import path from 'path';

async function runPerformanceTests() {
  const fetch = globalThis.fetch;
  const BASE_URL = 'http://localhost:5000/api/v1';

  async function benchmarkEndpoint(name: string, url: string, method: string = 'GET', body?: any, iterations: number = 30) {
    const times: number[] = [];
    for (let i = 0; i < iterations; i++) {
      const start = performance.now();
      const res = await fetch(url, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      await res.text();
      const duration = performance.now() - start;
      times.push(duration);
    }

    times.sort((a, b) => a - b);
    const min = times[0];
    const max = times[times.length - 1];
    const avg = times.reduce((s, t) => s + t, 0) / times.length;
    const p50 = times[Math.floor(times.length * 0.5)];
    const p95 = times[Math.floor(times.length * 0.95)];
    const p99 = times[Math.floor(times.length * 0.99)];

    return { name, iterations, min: Math.round(min), max: Math.round(max), avg: Math.round(avg), p50: Math.round(p50), p95: Math.round(p95), p99: Math.round(p99) };
  }

  const benchmarks = [
    await benchmarkEndpoint('Health Check', 'http://localhost:5000/health', 'GET', undefined, 30),
    await benchmarkEndpoint('Categories List', `${BASE_URL}/catalog/categories`, 'GET', undefined, 30),
    await benchmarkEndpoint('Shops List (10 stores)', `${BASE_URL}/shops`, 'GET', undefined, 30),
    await benchmarkEndpoint('Products Catalog (41 items)', `${BASE_URL}/products`, 'GET', undefined, 30),
    await benchmarkEndpoint('Role Login (JWT Issue)', `${BASE_URL}/auth/role-login`, 'POST', { role: 'customer' }, 30),
  ];

  // Client Bundle Metrics
  const distDir = path.resolve(process.cwd(), 'apps/web/dist/assets');
  let jsSize = 0;
  let cssSize = 0;
  let jsFile = '';
  let cssFile = '';

  if (fs.existsSync(distDir)) {
    const files = fs.readdirSync(distDir);
    for (const f of files) {
      const fullPath = path.join(distDir, f);
      const stat = fs.statSync(fullPath);
      if (f.endsWith('.js')) {
        jsFile = f;
        jsSize = stat.size;
      } else if (f.endsWith('.css')) {
        cssFile = f;
        cssSize = stat.size;
      }
    }
  }

  // System Health & Memory
  const healthRes: any = await fetch('http://localhost:5000/health').then(r => r.json());

  const report = {
    benchmarks,
    clientBundle: {
      jsFile,
      jsSizeKb: Math.round(jsSize / 1024),
      cssFile,
      cssSizeKb: Math.round(cssSize / 1024),
    },
    systemHealth: healthRes,
  };

  console.log('PERFORMANCE_TEST_RESULTS_START');
  console.log(JSON.stringify(report, null, 2));
  console.log('PERFORMANCE_TEST_RESULTS_END');
}

runPerformanceTests();
