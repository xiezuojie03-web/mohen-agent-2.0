"use client";
// 数据统计（平台运行工作区）：观看／收藏／评论取自 public.work_engagement 的真实计数。
// 没有可观看作品时数字为 0，这是真实结果而非占位；读取失败则明确说读取失败，不显示 0。
import {useCallback,useEffect,useState} from 'react';

interface Engagement {views:number;favorites:number;comments:number;available?:boolean}

export default function EngagementStats({enabled}:{enabled:boolean}) {
  const [data,setData]=useState<Engagement|null>(null);
  const [error,setError]=useState('');const [busy,setBusy]=useState(false);

  const load=useCallback(async(signal?:AbortSignal)=>{
    setBusy(true);setError('');
    try {
      const response=await fetch('/api/admin/metrics/engagement',{cache:'no-store',signal});
      const json=await response.json();
      if(!response.ok||!json.engagement)throw Error();
      if(!signal?.aborted)setData(json.engagement);
    } catch {
      if(!signal?.aborted){setData(null);setError('暂时无法读取观看／收藏／评论计数。');}
    } finally {
      if(!signal?.aborted)setBusy(false);
    }
  },[]);

  useEffect(()=>{
    if(!enabled){setData(null);return;}
    const controller=new AbortController();void load(controller.signal);return()=>controller.abort();
  },[enabled,load]);

  if(!enabled)return <p>请以运营角色登录后查看数据统计。</p>;

  return <section aria-label="观看收藏评论统计">
    <p className="admin__asset-meta">
      取自 public.work_engagement 的真实累计计数，累计口径不按周重置。当前可观看作品为 0 时，这些数字为 0 属真实结果。
    </p>
    <button type="button" disabled={busy} onClick={()=>void load()}>{busy?'读取中…':'刷新'}</button>
    {error&&<p role="alert">{error}</p>}
    {data&&<div className="admin__table-wrap"><table className="admin__table">
      <thead><tr><th>指标</th><th>累计</th></tr></thead>
      <tbody>
        <tr><td>观看</td><td><strong>{data.views}</strong></td></tr>
        <tr><td>收藏</td><td><strong>{data.favorites}</strong></td></tr>
        <tr><td>评论</td><td><strong>{data.comments}</strong></td></tr>
      </tbody>
    </table></div>}
  </section>;
}
