import {test,expect} from '@playwright/test';

const work={work_id:'synthetic-watch',revision_id:'revision-one',title:'合成撤权作品',revision_no:'1',description:'',published_at:'',content:JSON.stringify({beats:[{title:'第一章',narration:'撤权前的正文'},{title:'第二章',narration:'不应继续展示的正文'}]})};
// 真实交互：/watch 首屏是作品浏览页（selected=null），须点击作品卡片经 selectWork→revalidate
// 选中后才渲染正文；点击卡片会额外触发一次 /api/works/published 读取。mock 的读取次数据此对齐，
// 全部行为断言（撤权清空、失败清空、重试、定时重验、长章节 timer、逐章出处）保持不变。
test('WATCH clears already loaded content when chapter revalidation refuses it',async({page})=>{
 // 用可变的资格状态而非读取次数控制撤权，避免 focus/pageshow 额外重验造成计数竞态；行为断言不变。
 let allowed=true,reads=0;
 await page.route('**/api/works/published',route=>{reads++;return route.fulfill({json:{works:allowed?[work]:[]}});});
 await page.goto('/watch');
 await page.getByRole('button',{name:/合成撤权作品/}).click();
 await expect(page.getByText('撤权前的正文',{exact:true})).toBeVisible();
 allowed=false;
 await page.getByRole('button',{name:'下一章',exact:true}).click();
 await expect(page.getByText('撤权前的正文',{exact:true})).toHaveCount(0);
 await expect(page.getByText('不应继续展示的正文',{exact:true})).toHaveCount(0);
 expect(reads).toBeGreaterThan(1);
});
test('WATCH stops and clears content on qualification service failure, and retry reads current catalogue',async({page})=>{
 // 状态变量控制：failOnce 仅在翻章重验时返回一次 503，撤权后目录为空；不依赖精确读取次数。
 let allowed=true,failOnce=false,reads=0;
 await page.route('**/api/works/published',route=>{
   reads++;
   if(failOnce){failOnce=false;return route.fulfill({status:503,json:{ok:false}});}
   return route.fulfill({json:{works:allowed?[work]:[]}});
 });
 await page.goto('/watch');
 await page.getByRole('button',{name:/合成撤权作品/}).click();
 await expect(page.getByText('撤权前的正文',{exact:true})).toBeVisible();
 failOnce=true;
 await page.getByRole('button',{name:'自动翻页',exact:true}).click();
 await expect(page.getByText('作品暂时加载失败，请重试。',{exact:true})).toBeVisible();await expect(page.getByText('撤权前的正文',{exact:true})).toHaveCount(0);
 allowed=false;
 await page.getByRole('button',{name:'重试',exact:true}).click();
 await expect(page.getByText('暂无已发布作品',{exact:true})).toBeVisible();expect(reads).toBeGreaterThan(2);
});
test('WATCH rechecks an open page on focus and periodically',async({page})=>{
 let allowed=true,reads=0;
 await page.route('**/api/works/published',route=>{reads++;return route.fulfill({json:{works:allowed?[work]:[]}});});
 await page.clock.install();await page.goto('/watch');
 await page.getByRole('button',{name:/合成撤权作品/}).click();
 await expect(page.getByText('撤权前的正文',{exact:true})).toBeVisible();
 await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await expect.poll(()=>reads).toBeGreaterThan(2);
 allowed=false;await page.clock.fastForward(15_000);
 await expect(page.getByText('撤权前的正文',{exact:true})).toHaveCount(0);
});
test('WATCH refresh preserves a long chapter timer and rechecks before automatic advance',async({page})=>{
 let reads=0;
 const longWork={...work,content:JSON.stringify({beats:[{title:'长章节',narration:'长章节正文',directorTimecodeMs:0},{title:'后续章节',narration:'重新核验后的后续正文',directorTimecodeMs:20_000}]})};
 await page.route('**/api/works/published',route=>{reads++;return route.fulfill({json:{works:[longWork]}});});
 await page.clock.install();await page.goto('/watch');
 await page.getByRole('button',{name:/合成撤权作品/}).click();
 await expect(page.getByText('长章节正文',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'自动翻页',exact:true}).click();
 await expect(page.getByRole('button',{name:'停止翻页',exact:true})).toBeVisible();
 await page.clock.fastForward(15_000);await expect.poll(()=>reads).toBeGreaterThanOrEqual(3);
 await page.clock.fastForward(5_000);
 await expect(page.getByText('重新核验后的后续正文',{exact:true})).toBeVisible();expect(reads).toBeGreaterThanOrEqual(4);
});
test('WATCH shows only current chapter provenance text and closes back to the same chapter',async({page})=>{
 const sourced={...work,content:JSON.stringify({beats:[{title:'有出处章节',narration:'当前章阅读正文',provenanceRefs:['来源A，第3页','https://example.invalid/original']},{title:'无出处章节',narration:'无出处正文',provenanceRefs:[]}]})};
 await page.route('**/api/works/published',route=>route.fulfill({json:{works:[sourced]}}));
 await page.goto('/watch');
 await page.getByRole('button',{name:/合成撤权作品/}).click();
 await expect(page.getByText('当前章阅读正文',{exact:true})).toBeVisible();
 // Batch-19 WAT-012：C-03 相关探索 Tab 与显式交接入口开放；C-05 个人行为仍禁用。
 await expect(page.getByRole('button',{name:'相关探索',exact:true})).toBeEnabled();
 await page.getByRole('button',{name:'相关探索',exact:true}).click();
 await expect(page.getByTestId('watch-start-explore-handoff')).toBeEnabled();
 await expect(page.getByRole('button',{name:'收藏',exact:true})).toBeDisabled();
 await expect(page.getByRole('button',{name:'札记',exact:true})).toBeDisabled();
 await expect(page.getByRole('button',{name:'继续体验',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'作品简介',exact:true}).click();
 await page.getByRole('button',{name:'参考资料',exact:true}).click();
 const panel=page.getByRole('region',{name:'当前章节出处'});await expect(panel).toBeVisible();
 await expect(panel.getByText('来源A，第3页',{exact:true})).toBeVisible();
 await expect(panel.getByRole('link')).toHaveCount(0);
 await page.getByRole('button',{name:'返回当前章节',exact:true}).click();await expect(panel).toHaveCount(0);
 await expect(page.getByText('当前章阅读正文',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'下一章',exact:true}).click();await expect(page.getByText('无出处正文',{exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'参考资料',exact:true})).toBeDisabled();
 await expect(page.getByText('本章未提供可读出处。',{exact:true})).toBeVisible();
});
