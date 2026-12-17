// 平台运行三态（B3 STC03-A09）：配置／健康／未接入必须分开，读不到不许冒充健康或 0。
import {beforeEach,describe,expect,it,vi} from 'vitest';
const fx=vi.hoisted(()=>({value:vi.fn(),rows:vi.fn()}));
vi.mock('../../packages/data-access/src/index.mjs',()=>({queryValue:fx.value,queryRows:fx.rows}));
import {buildPlatformRuntime,NOT_CONNECTED_SERVICES,readTaskExecution} from '../../apps/web/lib/admin-platform-runtime';

const config={ready:true,components:[{id:'independent_gate',status:'CONFIGURED',missing_keys:[]}]};

beforeEach(()=>{
  vi.clearAllMocks();
  fx.value.mockResolvedValue(1);
  fx.rows.mockResolvedValue([{running:2,hold:3,failed:1,passed:5,last_started_at:'2026-12-10 01:00:00+00',last_finished_at:null,oldest_running_started_at:'2026-11-13 06:58:56+00'}]);
});

describe('平台运行三态', () => {
  it('配置、健康、未接入三块同时给出，配置永不被当成服务可用', async () => {
    const r = await buildPlatformRuntime(config);
    expect(r.configuration.state).toBe('CONFIGURATION_ONLY');
    expect(r.configuration.note).toContain('不代表任何服务正在运行');
    expect(r.health.state).toBe('HEALTHY');
    expect(r.health.latency_ms).not.toBeNull();
    expect(r.not_connected.length).toBeGreaterThan(0);
    for (const s of r.not_connected) expect(s.why.length).toBeGreaterThan(0);
  });

  it('探活失败就是 DEGRADED，且不留延迟数字', async () => {
    fx.value.mockRejectedValue(new Error('connection refused'));
    const r = await buildPlatformRuntime(config);
    expect(r.health.state).toBe('DEGRADED');
    expect(r.health.latency_ms).toBeNull();
    expect(r.health.error).toContain('connection refused');
    // 账本同样读不到时如实说读不到，不报 0。
    expect(r.migration_ledger.count).toBeNull();
  });

  it('任务执行用真实运行行统计', async () => {
    const r = await buildPlatformRuntime(config);
    expect(r.task_execution.state).toBe('LIVE');
    expect(r.task_execution).toMatchObject({running:2,hold:3,failed:1,passed:5});
  });

  it('任务执行读不到时标 UNREADABLE，不显示成 0 件', async () => {
    fx.rows.mockRejectedValue(new Error('query boom'));
    const t = await readTaskExecution();
    expect(t.state).toBe('UNREADABLE');
    expect(t.error).toContain('query boom');
  });

  it('未接入服务清单只声明没有真实健康来源，不宣称故障或正常', () => {
    const ids = NOT_CONNECTED_SERVICES.map((s) => s.id);
    expect(ids).toContain('provider');
    expect(ids).toContain('runner');
    for (const s of NOT_CONNECTED_SERVICES) expect(s.why).not.toContain('正常');
  });
});
