"use client";
// 平台运行三态（B3 STC03-A09 ＋ R4「平台运行摘要」）：配置检查／实时健康／未接入 HOLD。
// 三条不能混：配置齐备不代表服务可用；只有数据库做过真实往返；没接探活的服务保持 HOLD。
import {useCallback,useEffect,useState} from 'react';
import type {PlatformRuntime} from '../../lib/admin-platform-runtime';

const componentNames:Record<string,string>={
  execution_authority:'独立执行授权',
  credential_separation:'执行与签发身份隔离',
  producer:'生产执行身份',
  private_worker:'私有原件读取身份',
  independent_gate:'独立专业审核',
  private_storage:'私有原件存储',
};

function at(value:string|null):string{
  if(!value)return '—';
  return value.replace('T',' ').slice(0,19);
}

export default function ExecutionReadiness({enabled}:{enabled:boolean}) {
  const [runtime,setRuntime]=useState<PlatformRuntime|null>(null);
  const [error,setError]=useState('');const [busy,setBusy]=useState(false);

  const load=useCallback(async(signal?:AbortSignal)=>{
    setBusy(true);setError('');
    try {
      const response=await fetch('/api/admin/metrics',{cache:'no-store',signal});
      const data=await response.json();
      if(!response.ok||!data.platform_runtime)throw Error();
      if(!signal?.aborted)setRuntime(data.platform_runtime);
    } catch {
      if(!signal?.aborted){setRuntime(null);setError('暂时无法读取平台运行状态，请稍后刷新。');}
    } finally {
      if(!signal?.aborted)setBusy(false);
    }
  },[]);

  useEffect(()=>{
    if(!enabled){setRuntime(null);return;}
    const controller=new AbortController();void load(controller.signal);return()=>controller.abort();
  },[enabled,load]);

  if(!enabled)return <p>请以运营角色登录后查看平台运行状态。</p>;

  return <section aria-label="平台运行三态">
    <p className="admin__asset-meta">
      三态分开陈述：配置检查不等于服务可用；实时健康只有数据库的一次真实往返；没有真实探活来源的服务保持 HOLD。
      本页只读，不做自动修复。
    </p>
    <button type="button" disabled={busy} onClick={()=>void load()}>{busy?'检查中…':'刷新检查'}</button>
    {error&&<p role="alert">{error}</p>}

    {runtime&&<>
      <h3>① 配置检查（CONFIGURATION ONLY）</h3>
      <p>
        <span className={`admin__pill ${runtime.configuration.ready?'is-warn':'is-bad'}`}>
          {runtime.configuration.ready?'配置齐备 · 不代表服务可用':'配置未齐备'}
        </span>{' '}
        {runtime.configuration.note}
      </p>
      <ul>
        {runtime.configuration.components.map((c)=><li key={c.id}>
          <strong>{componentNames[c.id]??c.id}</strong>：{c.status==='CONFIGURED'?'已配置':c.status==='MISSING'?'待配置':'配置需修正'}
          {c.missing_keys.length>0&&<span>（缺少：{c.missing_keys.join('、')}）</span>}
        </li>)}
      </ul>

      <h3>② 实时健康（HEALTH）</h3>
      <p>
        <span className={`admin__pill ${runtime.health.state==='HEALTHY'?'is-ok':'is-bad'}`}>
          {runtime.health.state==='HEALTHY'?'数据库往返正常':'数据库往返失败'}
        </span>{' '}
        探针：{runtime.health.probe}
        {runtime.health.latency_ms!=null?` · 延迟 ${runtime.health.latency_ms} ms`:' · 延迟未取得'}
        {' · '}检查于 {at(runtime.health.checked_at)}
      </p>
      {runtime.health.error&&<p role="alert">失败原因：{runtime.health.error}</p>}

      <h3>③ 未接入（NOT CONNECTED · HOLD）</h3>
      <p className="admin__asset-meta">以下服务没有真实健康来源，因此不给「正常」也不给「故障」，一律保持 HOLD。</p>
      <div className="admin__table-wrap"><table className="admin__table">
        <thead><tr><th>服务</th><th>为什么不能报健康</th><th>状态</th></tr></thead>
        <tbody>
          {runtime.not_connected.map((s)=><tr key={s.id}>
            <td>{s.label}</td>
            <td>{s.why}</td>
            <td><span className="admin__pill is-warn">未接入 HOLD</span></td>
          </tr>)}
        </tbody>
      </table></div>

      <h3>任务执行（真实 control.production_runs）</h3>
      {runtime.task_execution.state==='LIVE'?<>
        <p>
          运行中 <strong>{runtime.task_execution.running}</strong> 件
          {runtime.task_execution.oldest_running_started_at
            ? `（最早一件开始于 ${at(runtime.task_execution.oldest_running_started_at)}，至今未结束）`
            : ""}
          · 等待 HOLD <strong>{runtime.task_execution.hold}</strong> 件 ·
          失败 <strong>{runtime.task_execution.failed}</strong> 件 ·
          通过 <strong>{runtime.task_execution.passed}</strong> 件 ·
          最近开始 {at(runtime.task_execution.last_started_at)} · 最近结束 {at(runtime.task_execution.last_finished_at)}
        </p>
        <p className="admin__asset-meta">状态取值照生产原样统计（RUNNING／HOLD／FAILED／PASS），不把 HOLD 混进失败，也不把未结束的运行算成成功。</p>
      </>:<p role="alert">任务执行统计读取失败，这里不给数字：{runtime.task_execution.error}</p>}

      <h3>迁移账本</h3>
      <p>
        {runtime.migration_ledger.count==null
          ? `读取失败：${runtime.migration_ledger.note}`
          : `账本 ${runtime.migration_ledger.count} 条 —— ${runtime.migration_ledger.note}`}
      </p>

      <p className="admin__hint">{runtime.note} 读取时间：{at(runtime.checked_at)}</p>
    </>}
  </section>;
}
