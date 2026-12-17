// apps/web/lib/admin-platform-runtime.ts — 平台运行三态（B3 STC03-A09 ＋ R4「平台运行摘要」）
//
// 依据：B3 `STC03-A09`——「配置检查 / 实时健康 / 未接入」三态必须分开；未接入服务显示 HOLD；
//      不得把配置清单显示成服务实时健康或自动修复结果；异常与更新时间必须可追溯。
//      R4「平台运行摘要」三行：配置检查（不代表服务可用）／服务探活（未接入真实探活）／任务执行。
// 边界：只读。不做自动修复、不把配置当健康、不给未探活的服务编造状态。
import { queryValue, queryRows } from "@mohen/data-access";

export interface PlatformComponentStatus {
  id: string;
  status: string;
  missing_keys: string[];
}

export interface PlatformRuntime {
  checked_at: string;
  /** ①配置检查：只说明当前部署的配置是否齐备，不代表服务可用。 */
  configuration: {
    state: "CONFIGURATION_ONLY";
    ready: boolean;
    note: string;
    components: PlatformComponentStatus[];
  };
  /** ②实时健康：只对真正能探活的依赖给结论（当前为数据库）。 */
  health: {
    state: "HEALTHY" | "DEGRADED";
    probe: string;
    latency_ms: number | null;
    checked_at: string;
    error: string | null;
  };
  /** ③未接入：无法探活、也没有真实健康来源的服务，如实列 HOLD。 */
  not_connected: Array<{ id: string; label: string; why: string }>;
  /** 任务执行：用真实生产运行行统计，不用模拟态；读不到就标 UNREADABLE，不显示成 0。 */
  task_execution: {
    state: "LIVE" | "UNREADABLE";
    error: string | null;
    running: number;
    /** 真实状态取值含 HOLD（等待），不能只统计成功与失败。 */
    hold: number;
    failed: number;
    /** 生产里真实的成功状态是 PASS（不是 SUCCEEDED/COMPLETED）。 */
    passed: number;
    last_started_at: string | null;
    last_finished_at: string | null;
    /** 仍在 RUNNING 的最早开始时间：用来看清「卡了多久」。 */
    oldest_running_started_at: string | null;
  };
  /** 迁移账本：读得到就读真实条数，读不到如实说读不到。 */
  migration_ledger: { count: number | null; note: string };
  note: string;
}

/**
 * 当前无法探活的服务。这些不是「健康」也不是「故障」，而是没有真实健康来源：
 * 保持 HOLD，等接上真实探活再改状态，不用配置文件推断它们活着。
 */
export const NOT_CONNECTED_SERVICES: Array<{ id: string; label: string; why: string }> = [
  {
    id: "provider",
    label: "外部模型与 Provider",
    why: "没有供应商侧探活接口被接入；配置了密钥不等于服务可用，也不代表额度可用。",
  },
  {
    id: "runner",
    label: "生产执行 Runner",
    why: "Runner 侧没有心跳上报通道，只能看到运行行状态，无法判断进程本身是否在跑。",
  },
  {
    id: "storage",
    label: "私有原件存储",
    why: "未接入对象存储的可读性探针；桶内对象数需单独只读核验，不能由配置推断。",
  },
  {
    id: "watch_consumer",
    label: "WATCH 消费链",
    why: "没有消费侧健康上报；当前可观看作品数为 0，自然也没有可观测的消费流量。",
  },
];

/** 真实探活：对数据库做一次最轻量往返并计时。失败就是失败，不吞成「正常」。 */
export async function probeDatabase(now = Date.now()): Promise<PlatformRuntime["health"]> {
  const started = Date.now();
  try {
    await queryValue("select 1");
    return {
      state: "HEALTHY",
      probe: "select 1（数据库一次真实往返）",
      latency_ms: Date.now() - started,
      checked_at: new Date(now).toISOString(),
      error: null,
    };
  } catch (e) {
    return {
      state: "DEGRADED",
      probe: "select 1（数据库一次真实往返）",
      latency_ms: null,
      checked_at: new Date(now).toISOString(),
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

/** 任务执行状态：真实统计 control.production_runs，不用演示态。 */
export async function readTaskExecution(): Promise<PlatformRuntime["task_execution"]> {
  try {
  const rows = await queryRows(
    `select count(*) filter (where status = 'RUNNING')::int as running,
            count(*) filter (where status = 'HOLD')::int as hold,
            count(*) filter (where status = 'FAILED')::int as failed,
            count(*) filter (where status = 'PASS')::int as passed,
            max(started_at)::text as last_started_at,
            max(finished_at)::text as last_finished_at,
            min(started_at) filter (where status = 'RUNNING')::text as oldest_running_started_at
       from control.production_runs`
  ) as unknown as Array<Record<string, unknown>>;
  const r = rows[0] ?? {};
  const num = (v: unknown) => Number(v ?? 0);
  return {
    state: "LIVE",
    error: null,
    running: num(r.running),
    hold: num(r.hold),
    failed: num(r.failed),
    passed: num(r.passed),
    last_started_at: r.last_started_at == null ? null : String(r.last_started_at),
    last_finished_at: r.last_finished_at == null ? null : String(r.last_finished_at),
    oldest_running_started_at: r.oldest_running_started_at == null ? null : String(r.oldest_running_started_at),
  };
  } catch (e) {
    // 状态页不能因为一次探活失败就整页报错，也不能把失败显示成 0 件。
    return {
      state: "UNREADABLE",
      error: e instanceof Error ? e.message : String(e),
      running: 0, hold: 0, failed: 0, passed: 0,
      last_started_at: null, last_finished_at: null, oldest_running_started_at: null,
    };
  }
}

/** 迁移账本：`supabase_migrations.schema_migrations` 不一定对应用角色可见，读不到就说读不到。 */
export async function readMigrationLedger(): Promise<PlatformRuntime["migration_ledger"]> {
  try {
    const n = await queryValue("select count(*)::int from supabase_migrations.schema_migrations");
    return { count: Number(n ?? 0), note: "账本行数；账本是否与 supabase/migrations 目录一致需单独比对。" };
  } catch (e) {
    return {
      count: null,
      note: `账本对当前角色不可读：${e instanceof Error ? e.message : String(e)}`,
    };
  }
}

/** 组合平台运行三态。配置来自既有 cloudExecutionReadiness，其余全部实测。 */
export async function buildPlatformRuntime(
  configuration: { ready: boolean; components: PlatformComponentStatus[] },
  now = Date.now()
): Promise<PlatformRuntime> {
  const [health, taskExecution, ledger] = await Promise.all([
    probeDatabase(now),
    readTaskExecution(),
    readMigrationLedger(),
  ]);
  return {
    checked_at: new Date(now).toISOString(),
    configuration: {
      state: "CONFIGURATION_ONLY",
      ready: configuration.ready,
      note: configuration.ready
        ? "配置齐备：这只说明部署里的配置项在，不代表任何服务正在运行。"
        : "配置尚未齐备：缺失项见下方清单，生产任务保持暂停。",
      components: configuration.components,
    },
    health,
    not_connected: NOT_CONNECTED_SERVICES,
    task_execution: taskExecution,
    migration_ledger: ledger,
    note:
      "三态分开陈述：配置检查不等于服务可用；实时健康只有数据库一次真实往返；未接入的服务保持 HOLD，" +
      "不因配置文件存在而报健康。本页不做自动修复，异常与检查时间照实显示。",
  };
}
