type MockBuild = {
  id: string;
  web_url: string;
  message: string;
  commit_sha: string;
  pipeline: string;
  branch: string;
  state: string;
  created_at: string;
  started_at: string;
  finished_at: string;
  author: string;
  pr_number: string;
};

type MockGroupSummary = {
  group: string;
  state: "passed" | "failed" | "running" | "blocked";
  passed: number;
  failed: number;
  running: number;
  blocked: number;
  total: number;
  failedJobs: Array<{ name: string; web_url: string }>;
};

type MockJobInfo = {
  name: string;
  state: string;
  web_url?: string;
};

const MOCK_BUILDS: MockBuild[] = [
  {
    id: "xpu-build-9004",
    web_url: "https://buildkite.com/vllm/intel-ci/builds/9004",
    message: "[XPU][CI] Demo A: basic + benchmark + quantization",
    commit_sha: "a1b2c3d",
    pipeline: "intel CI",
    branch: "main",
    state: "failed",
    created_at: "2026-08-12T10:05:00Z",
    started_at: "2026-08-12T10:07:00Z",
    finished_at: "2026-08-12T11:02:00Z",
    author: "zengxian",
    pr_number: "52004",
  },
  {
    id: "xpu-build-9003",
    web_url: "https://buildkite.com/vllm/intel-ci/builds/9003",
    message: "[XPU][CI] Demo B: engine + executor + samplers",
    commit_sha: "b2c3d4e",
    pipeline: "intel CI",
    branch: "main",
    state: "passed",
    created_at: "2026-08-12T06:20:00Z",
    started_at: "2026-08-12T06:21:00Z",
    finished_at: "2026-08-12T07:01:00Z",
    author: "zengxian",
    pr_number: "52003",
  },
  {
    id: "xpu-build-9002",
    web_url: "https://buildkite.com/vllm/intel-ci/builds/9002",
    message: "[XPU][CI] Demo C: kernels + lora + expert parallelism",
    commit_sha: "c3d4e5f",
    pipeline: "intel CI",
    branch: "main",
    state: "running",
    created_at: "2026-08-11T19:00:00Z",
    started_at: "2026-08-11T19:03:00Z",
    finished_at: "",
    author: "zengxian",
    pr_number: "52002",
  },
  {
    id: "xpu-build-9001",
    web_url: "https://buildkite.com/vllm/intel-ci/builds/9001",
    message: "[XPU][CI] Demo D: miscellaneous + runner v2",
    commit_sha: "d4e5f6a",
    pipeline: "intel CI",
    branch: "main",
    state: "passed",
    created_at: "2026-08-11T13:20:00Z",
    started_at: "2026-08-11T13:23:00Z",
    finished_at: "2026-08-11T14:11:00Z",
    author: "zengxian",
    pr_number: "52001",
  },
  {
    id: "xpu-build-9000",
    web_url: "https://buildkite.com/vllm/intel-ci/builds/9000",
    message: "[XPU][CI] Demo E: distributed + multimodal",
    commit_sha: "e5f6a7b",
    pipeline: "intel CI",
    branch: "main",
    state: "running",
    created_at: "2026-08-11T07:00:00Z",
    started_at: "2026-08-11T07:02:00Z",
    finished_at: "",
    author: "zengxian",
    pr_number: "52000",
  },
];

const MOCK_BUILD_DURATIONS = [
  {
    id: "xpu-build-9000",
    state: "running",
    created_at: "2026-08-11T07:00:00Z",
    started_at: "2026-08-11T07:02:00Z",
    finished_at: null,
    duration_mins: 46,
  },
  {
    id: "xpu-build-9001",
    state: "passed",
    created_at: "2026-08-11T13:20:00Z",
    started_at: "2026-08-11T13:23:00Z",
    finished_at: "2026-08-11T14:11:00Z",
    duration_mins: 48,
  },
  {
    id: "xpu-build-9002",
    state: "running",
    created_at: "2026-08-11T19:00:00Z",
    started_at: "2026-08-11T19:03:00Z",
    finished_at: null,
    duration_mins: 75,
  },
  {
    id: "xpu-build-9003",
    state: "passed",
    created_at: "2026-08-12T06:20:00Z",
    started_at: "2026-08-12T06:21:00Z",
    finished_at: "2026-08-12T07:01:00Z",
    duration_mins: 40,
  },
  {
    id: "xpu-build-9004",
    state: "failed",
    created_at: "2026-08-12T10:05:00Z",
    started_at: "2026-08-12T10:07:00Z",
    finished_at: "2026-08-12T11:02:00Z",
    duration_mins: 55,
  },
];

const MOCK_JOBS_BY_BUILD_AND_GROUP: Record<string, Record<string, MockJobInfo[]>> = {
  // Build A: Basic Correctness + Benchmarks + Quantization (Benchmarks failed)
  "xpu-build-9004": {
    "XPU Basic Correctness": [
      { name: "XPU Sleep Mode", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9004#basic" },
    ],
    "XPU Benchmarks": [
      { name: "XPU Benchmarks CLI Test", state: "failed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9004#benchmarks" },
    ],
    "XPU Quantization": [
      { name: "XPU Quantization", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9004#quant" },
    ],
  },
  // Build B: Engine + Model Executor + Samplers (all passed)
  "xpu-build-9003": {
    "XPU Engine": [
      { name: "XPU Engine", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9003#engine" },
      { name: "XPU Engine (1 GPU)", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9003#engine-1gpu" },
      { name: "XPU V1 e2e (2 GPUs)", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9003#e2e-2gpu" },
    ],
    "XPU Model Executor": [
      { name: "XPU Model Executor", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9003#model-executor" },
    ],
    "XPU Samplers": [
      { name: "XPU Samplers Test", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9003#samplers" },
    ],
  },
  // Build C: Kernels + LoRA (all 6 steps) + Expert Parallelism (some running)
  "xpu-build-9002": {
    "XPU Kernels": [
      { name: "XPU vLLM IR Tests", state: "running", web_url: "https://buildkite.com/vllm/intel-ci/builds/9002#kernels" },
    ],
    "XPU LoRA": [
      { name: "XPU LoRA Runtime + Utils", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9002#lora-runtime" },
      { name: "XPU LoRA Fused/MoE Kernels", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9002#lora-moe" },
      { name: "XPU LoRA Punica Kernels", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9002#lora-punica" },
      { name: "XPU LoRA Punica FP8/XPU Ops", state: "running", web_url: "https://buildkite.com/vllm/intel-ci/builds/9002#lora-fp8" },
      { name: "XPU LoRA Models", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9002#lora-models" },
      { name: "XPU LoRA Multimodal", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9002#lora-mm" },
    ],
    "XPU Expert Parallelism": [
      { name: "XPU EPLB Algorithm", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9002#eplb" },
    ],
  },
  // Build D: Miscellaneous (all 9 steps) + Model Runner V2 (all 4 steps)
  "xpu-build-9001": {
    "XPU Miscellaneous": [
      { name: "XPU V1 Core + KV + Metrics", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#misc-core" },
      { name: "XPU V1 Sample + Logits", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#misc-sample" },
      { name: "XPU Basic Models Tests (Initialization)", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#misc-basic" },
      { name: "XPU CPU Offload", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#misc-offload" },
      { name: "XPU NixlConnector PD accuracy (4 GPUs)", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#misc-nixl" },
      { name: "XPU Regression", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#misc-regression" },
      { name: "XPU Metrics, Tracing (2 GPUs)", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#misc-metrics" },
      { name: "XPU Async Engine, Inputs, Utils, Worker", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#misc-async" },
      { name: "XPU Fusion Unit Tests", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#misc-fusion" },
    ],
    "XPU Model Runner V2": [
      { name: "XPU Model Runner V2 Core Tests", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#mrv2-core" },
      { name: "XPU Model Runner V2 Examples", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#mrv2-examples" },
      { name: "XPU Model Runner V2 Distributed (2 GPUs)", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#mrv2-dist" },
      { name: "XPU Model Runner V2 Spec Decode", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#mrv2-spec" },
    ],
  },
  // Build E: Models - Distributed + Models - Multimodal (all 5 steps, some running)
  "xpu-build-9000": {
    "XPU Models - Distributed": [
      { name: "XPU Distributed Model Tests (2 GPUs)", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9000#dist-models" },
    ],
    "XPU Models - Multimodal": [
      { name: "XPU Multi-Modal Models (Standard) 1: qwen2", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9000#mm-1" },
      { name: "XPU Multi-Modal Models (Standard) 2: qwen3 + gemma", state: "passed", web_url: "https://buildkite.com/vllm/intel-ci/builds/9000#mm-2" },
      { name: "XPU Multi-Modal Models (Standard) 3: llava + qwen2_vl", state: "running", web_url: "https://buildkite.com/vllm/intel-ci/builds/9000#mm-3" },
      { name: "XPU Multi-Modal Models (Standard) 4: other + whisper", state: "running", web_url: "https://buildkite.com/vllm/intel-ci/builds/9000#mm-4" },
      { name: "XPU Multi-Modal Processor", state: "running", web_url: "https://buildkite.com/vllm/intel-ci/builds/9000#mm-processor" },
    ],
  },
};

function summarizeGroup(group: string, jobs: MockJobInfo[]): MockGroupSummary {
  const passed = jobs.filter((j) => j.state === "passed").length;
  const failed = jobs.filter((j) => ["failed", "failing", "broken", "timed_out"].includes(j.state)).length;
  const running = jobs.filter((j) => ["running", "scheduled", "reserved"].includes(j.state)).length;
  const blocked = Math.max(0, jobs.length - passed - failed - running);
  const state =
    failed > 0
      ? "failed"
      : running > 0
        ? "running"
        : passed > 0 && passed === jobs.length
          ? "passed"
          : "blocked";
  return {
    group,
    state,
    passed,
    failed,
    running,
    blocked,
    total: jobs.length,
    failedJobs: jobs
      .filter((j) => ["failed", "failing", "broken", "timed_out"].includes(j.state) && j.web_url)
      .map((j) => ({ name: j.name, web_url: j.web_url! })),
  };
}

export function getMockBuildFilters() {
  return {
    pipelines: ["intel CI", "CI", "AMD CI"],
    branches: ["main"],
  };
}

export function getMockBuildsPage(params: {
  pipeline: string | null;
  branch: string | null;
  page: number;
  pageSize: number;
}) {
  const filtered = MOCK_BUILDS.filter((b) => {
    if (params.pipeline && b.pipeline !== params.pipeline) return false;
    if (params.branch && b.branch !== params.branch) return false;
    return true;
  });

  const start = params.page * params.pageSize;
  const end = start + params.pageSize;
  const pageRows = filtered.slice(start, end);

  const passed = filtered.filter((b) => b.state === "passed").length;
  const failed = filtered.filter((b) => ["failed", "failing"].includes(b.state)).length;
  const total = filtered.length;
  const passRate = passed + failed > 0 ? Math.round((passed / (passed + failed)) * 100) : 0;

  return {
    builds: pageRows,
    buildDurations: MOCK_BUILD_DURATIONS,
    summary: { total, passed, failed, passRate },
    pagination: {
      page: params.page,
      pageSize: params.pageSize,
      totalPages: Math.max(1, Math.ceil(total / params.pageSize)),
    },
  };
}

export function getMockBuildGroups(buildIds: string[]) {
  const groupsByBuild: Record<string, MockGroupSummary[]> = {};
  const compactJobsByBuild: Record<string, Record<string, Array<[number, string]>>> = {};

  const jobToGroup = new Map<string, string>();
  for (const buildId of buildIds) {
    const groupedJobs = MOCK_JOBS_BY_BUILD_AND_GROUP[buildId] ?? {};
    for (const [groupName, jobs] of Object.entries(groupedJobs)) {
      for (const job of jobs) {
        if (!jobToGroup.has(job.name)) {
          jobToGroup.set(job.name, groupName);
        }
      }
    }
  }

  const jobNames = [...jobToGroup.keys()].sort((a, b) => a.localeCompare(b));
  const jobNameIndex = new Map(jobNames.map((name, index) => [name, index]));

  for (const buildId of buildIds) {
    const groupedJobs = MOCK_JOBS_BY_BUILD_AND_GROUP[buildId] ?? {};
    compactJobsByBuild[buildId] = {};
    groupsByBuild[buildId] = Object.entries(groupedJobs).map(([groupName, jobs]) => {
      compactJobsByBuild[buildId][groupName] = jobs.map((job) => [jobNameIndex.get(job.name)!, job.state]);
      return summarizeGroup(groupName, jobs);
    });
  }

  const jobOptions = [...jobToGroup.entries()]
    .map(([name, group]) => ({ name, group }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    groupsByBuild,
    jobNames,
    jobsByBuild: compactJobsByBuild,
    jobOptions,
  };
}

export function getMockBuildJobs(buildIds: string[], groups: string[]) {
  const groupSet = new Set(groups);
  const jobsByBuild: Record<string, Record<string, MockJobInfo[]>> = {};

  for (const buildId of buildIds) {
    const groupedJobs = MOCK_JOBS_BY_BUILD_AND_GROUP[buildId] ?? {};
    jobsByBuild[buildId] = Object.fromEntries(
      Object.entries(groupedJobs).filter(([groupName]) => groupSet.has(groupName)),
    );
  }

  return { jobsByBuild };
}