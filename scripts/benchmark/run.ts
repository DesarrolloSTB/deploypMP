import { mkdir, writeFile } from "node:fs/promises";
import autocannon from "autocannon";

const CONNECTIONS = 10;
const DURATION_SECONDS = 30;
const RUNS = 3;
const REPO = "DesarrolloSTB/deploypMP";
const OUTPUT = new URL("../../docs/benchmark/results.json", import.meta.url);

/**
 * PROD APIs and the region where each one runs. Add each provider when its URL is live.
 * Netlify is left out: its sites stopped answering during this load (see docs/benchmark/README.md).
 */
const TARGETS = [
  {
    slug: "heroku",
    job: "heroku",
    region: "us",
    api: "https://deploypmp-prod-ffc603da7571.herokuapp.com/api"
  },
  {
    slug: "render",
    job: "render",
    region: "oregon",
    api: "https://deploypmp-api-prod.onrender.com/api"
  },
  {
    slug: "supabase",
    job: "supabase",
    region: "us-east-1",
    api: "https://fcrprqfkmhwujromcjlf.supabase.co/functions/v1/api"
  }
];

/** Usage per environment for the monthly cost. */
const WORKLOAD = {
  instances: 1,
  bandwidthGb: 20,
  buildMinutes: 100,
  environments: ["qa", "prod"]
};

async function getJson(url: string, init: RequestInit = {}) {
  const response = await fetch(url, { signal: AbortSignal.timeout(120_000), ...init });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
}

/** Time of the first request. It is a cold start only if the service was idle. */
async function measureColdStart(url: string) {
  const start = performance.now();
  await getJson(url);
  return Math.round(performance.now() - start);
}

async function measureLoad(url: string) {
  const latencies: number[] = [];
  let failed = 0;

  for (let run = 0; run < RUNS; run++) {
    const result = await autocannon({
      url,
      connections: CONNECTIONS,
      duration: DURATION_SECONDS,
      setupClient: (client) =>
        client.on("response", (_status, _bytes, milliseconds) => latencies.push(milliseconds))
    });
    failed += result.errors + result.non2xx;
  }

  latencies.sort((a, b) => a - b);
  const percentile = (p: number) => Math.round(latencies[Math.floor((latencies.length - 1) * p)]);

  return {
    requests: latencies.length,
    p50Ms: percentile(0.5),
    p95Ms: percentile(0.95),
    errorRate: failed / latencies.length
  };
}

/** Seconds of the last successful PROD deploy of each provider, by job name. */
async function getDeploySeconds() {
  const seconds = new Map<string, number>();
  const api = `https://api.github.com/repos/${REPO}/actions`;
  const { workflow_runs: runs } = await getJson(`${api}/runs?branch=main&per_page=10`);

  for (const run of runs) {
    const { jobs } = await getJson(`${api}/runs/${run.id}/jobs?per_page=50`);
    for (const job of jobs) {
      const name = job.name.split(" / ").at(-1);
      if (job.conclusion !== "success" || seconds.has(name)) continue;
      seconds.set(name, (Date.parse(job.completed_at) - Date.parse(job.started_at)) / 1000);
    }
  }
  return seconds;
}

const deploySeconds = await getDeploySeconds();
const results = [];

for (const { slug, job, region, api } of TARGETS) {
  try {
    console.log(`Measuring ${slug}...`);
    const coldStartMs = await measureColdStart(`${api}/platforms`);
    const load = await measureLoad(`${api}/platforms`);
    const { data } = await getJson(`${api}/estimate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ platformId: slug, ...WORKLOAD })
    });

    results.push({
      slug,
      region,
      coldStartMs,
      ...load,
      deploySeconds: deploySeconds.get(job) ?? null,
      monthlyUsd: data.monthlyTotal
    });
  } catch (error) {
    console.error(`Skipped ${slug}: ${error}`);
  }
}

results.sort((a, b) => a.p95Ms - b.p95Ms);
const settings = { connections: CONNECTIONS, durationSeconds: DURATION_SECONDS, runs: RUNS };
await mkdir(new URL(".", OUTPUT), { recursive: true });
await writeFile(
  OUTPUT,
  `${JSON.stringify({ date: new Date().toISOString(), settings, workload: WORKLOAD, results }, null, 2)}\n`
);
console.table(results);
