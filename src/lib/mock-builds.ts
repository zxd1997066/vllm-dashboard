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
    id: "xpu-build-9001",
    web_url: "https://buildkite.com/vllm/intel-ci/builds/9001",
    message: "[XPU][CI] Demo: verify XPU group mapping",
    commit_sha: "abc1234",
    pipeline: "intel CI",
    branch: "main",
    state: "failed",
    created_at: "2026-08-12T08:05:00Z",
    started_at: "2026-08-12T08:08:00Z",
    finished_at: "2026-08-12T09:18:00Z",
    author: "zengxian",
    pr_number: "52001",
  },
  {
    id: "xpu-build-9000",
    web_url: "https://buildkite.com/vllm/intel-ci/builds/9000",
    message: "[XPU][CI] Demo: all groups passed",
    commit_sha: "def5678",
    pipeline: "intel CI",
    branch: "main",
    state: "passed",
    created_at: "2026-08-11T13:20:00Z",
    started_at: "2026-08-11T13:23:00Z",
    finished_at: "2026-08-11T14:11:00Z",
    author: "zengxian",
    pr_number: "52000",
  },
  {
    id: "xpu-build-8999",
    web_url: "https://buildkite.com/vllm/intel-ci/builds/8999",
    message: "[XPU][CI] Demo: running multimodal",
    commit_sha: "fedcba9",
    pipeline: "intel CI",
    branch: "feature/xpu-demo",
    state: "running",
    created_at: "2026-08-11T07:00:00Z",
    started_at: "2026-08-11T07:02:00Z",
    finished_at: "",
    author: "zengxian",
    pr_number: "51999",
  },
];

const MOCK_BUILD_DURATIONS = [
  {
    id: "xpu-build-8999",
    state: "running",
    created_at: "2026-08-11T07:00:00Z",
    started_at: "2026-08-11T07:02:00Z",
    finished_at: null,
    duration_mins: 46,
  },
  {
    id: "xpu-build-9000",
    state: "passed",
    created_at: "2026-08-11T13:20:00Z",
    started_at: "2026-08-11T13:23:00Z",
    finished_at: "2026-08-11T14:11:00Z",
    duration_mins: 48,
  },
  {
    id: "xpu-build-9001",
    state: "failed",
    created_at: "2026-08-12T08:05:00Z",
    started_at: "2026-08-12T08:08:00Z",
    finished_at: "2026-08-12T09:18:00Z",
    duration_mins: 70,
  },
];

const MOCK_JOBS_BY_BUILD_AND_GROUP: Record<string, Record<string, MockJobInfo[]>> = {
  "xpu-build-9001": {
    "Engine Intel": [
      {
        name: "XPU Engine",
        state: "passed",
        web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#engine",
      },
      {
        name: "XPU Engine (1 GPU)",
        state: "failed",
        web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#engine-1gpu",
      },
    ],
    "Model Executor Intel": [
      {
        name: "XPU Model Executor",
        state: "passed",
        web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#model-executor",
      },
    ],
    "Models - Multimodal": [
      {
        name: "XPU Multi-Modal Models (Standard) 1: qwen2",
        state: "passed",
        web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#mm-1",
      },
      {
        name: "XPU Multi-Modal Processor",
        state: "running",
        web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#mm-processor",
      },
    ],
    "Samplers Intel": [
      {
        name: "XPU Samplers Test",
        state: "passed",
        web_url: "https://buildkite.com/vllm/intel-ci/builds/9001#samplers",
      },
    ],
  },
  "xpu-build-9000": {
    "Engine Intel": [
      {
        name: "XPU Engine",
        state: "passed",
        web_url: "https://buildkite.com/vllm/intel-ci/builds/9000#engine",
      },
    ],
    "Kernels Intel": [
      {
        name: "XPU vLLM IR Tests",
        state: "passed",
        web_url: "https://buildkite.com/vllm/intel-ci/builds/9000#kernels",
      },
    ],
    "LoRA Intel": [
      {
        name: "XPU LoRA Models",
        state: "passed",
        web_url: "https://buildkite.com/vllm/intel-ci/builds/9000#lora",
      },
    ],
  },
  "xpu-build-8999": {
    "Models - Multimodal": [
      {
        name: "XPU Multi-Modal Models (Standard) 2: qwen3 + gemma",
        state: "running",
        web_url: "https://buildkite.com/vllm/intel-ci/builds/8999#mm-2",
      },
    ],
    "Model Runner V2 Intel": [
      {
        name: "XPU Model Runner V2 Core Tests",
        state: "running",
        web_url: "https://buildkite.com/vllm/intel-ci/builds/8999#mrv2",
      },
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
    branches: ["main", "feature/xpu-demo"],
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