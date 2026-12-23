import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {build} from 'esbuild';
import nft from 'next/dist/compiled/@vercel/nft/index.js';
const {nodeFileTrace}=nft;
// ADR-003：体验页运行期开始消费 @mohen/agent-runtime（理解/选择）与 @mohen/data-access（只读检索）
const nextConfig = {
  outputFileTracingRoot: fileURLToPath(new URL("../../",import.meta.url)),
  outputFileTracingIncludes: {
    "/api/studio/research-tasks/*/production": ["../../AGENTS.md","../../specs/data-production/production-registry.json","../../specs/data-production/schemas/production-registry.schema.json","../../tools/lib/method-plan-input.mjs"],
    "/api/studio/research-tasks/[id]/production": ["../../AGENTS.md","../../specs/data-production/production-registry.json","../../specs/data-production/schemas/production-registry.schema.json","../../tools/lib/method-plan-input.mjs"],
    "/api/admin/d00-authorizations": ["../../AGENTS.md","../../specs/data-production/production-registry.json","../../specs/data-production/schemas/production-registry.schema.json"],
    "/api/admin/d00-authorizations/[id]/decision": ["../../AGENTS.md","../../specs/data-production/production-registry.json","../../specs/data-production/schemas/production-registry.schema.json"],
    "/api/admin/d00-authorizations/[id]/revoke": ["../../AGENTS.md","../../specs/data-production/production-registry.json","../../specs/data-production/schemas/production-registry.schema.json"],
    "/api/admin/d00-authorizations/[id]/events": ["../../AGENTS.md","../../specs/data-production/production-registry.json","../../specs/data-production/schemas/production-registry.schema.json"],
    "/api/internal/production-execute": ["../../AGENTS.md","../../pipelines/data-production/**/*","../../packages/data-access/**/*","../../specs/data-production/**/*","../../tools/lib/method-plan-input.mjs","../../apps/web/lib/studio/provider-dispatcher.ts"],
    // Gate machine review runs tools/rule-gate-reviewer.mjs in-process; its
    // import chain (tools, specs contracts, data-access) must be present in the
    // deployed function, not just in the production-execute route.
    "/api/internal/gate-review": ["../../AGENTS.md","../../tools/**/*","../../pipelines/data-production/**/*","../../packages/data-access/**/*","../../specs/data-production/**/*"],
  },
  transpilePackages: ["@mohen/experience-engine", "@mohen/agent-runtime", "@mohen/data-access"],
  // K4：PDF 文本抽取走 Node 原生模块，不参与前端打包。
  serverExternalPackages: ["pdf-parse", "nodemailer"],
};
export default async function configure(phase){
  // The existing Runner executes as raw Node rather than as a webpack chunk.
  // Trace its bare dependencies explicitly; bundled Ajv is not available to it.
  const root=fileURLToPath(new URL("../../",import.meta.url));
  if(phase==='phase-production-build'){
    const outdir=path.join(root,'apps/web/cloud-runner-dependencies');
    for(const [name,entry,resolveDir] of [
      ['ajv-2020','ajv/dist/2020.js',root],
      ['pg','pg',path.join(root,'packages/data-access')],
    ]){
      await build({stdin:{contents:`module.exports=require(${JSON.stringify(entry)});`,resolveDir},
        outfile:path.join(outdir,name+'.cjs'),bundle:true,platform:'node',format:'cjs',
        target:'node22',external:['pg-native','cloudflare:sockets']});
    }
    nextConfig.outputFileTracingIncludes["/api/internal/production-execute"].push("cloud-runner-dependencies/*.cjs");
  }
  // WP-G7-06：只允许仓库内批准来源的追踪依赖进入函数包；nodeFileTrace 在本地工作区
  // 可能命中绝对临时文件（系统 Temp 的 SQL 转储）或 .mohen 工作副本，必须剔除。
  const traceAllowedRoots=["apps/","packages/","pipelines/","tools/","specs/","node_modules/"];
  const traceAllowedFiles=new Set(["AGENTS.md","package.json","pnpm-workspace.yaml"]);
  const {fileList}=await nodeFileTrace([root+"pipelines/data-production/run.mjs",root+"apps/web/lib/studio/provider-dispatcher.ts"],{base:root,processCwd:root});
  const traceIncludes=Array.from(fileList).filter((file)=>{
    const normalized=String(file).replaceAll("\\","/");
    if(path.isAbsolute(file)||/^[A-Za-z]:\//.test(normalized)||normalized.split("/").includes(".."))return false;
    return traceAllowedRoots.some(prefix=>normalized.startsWith(prefix))||traceAllowedFiles.has(normalized);
  }).map((file)=>"../../"+String(file).replaceAll("\\","/"));
  nextConfig.outputFileTracingIncludes["/api/internal/production-execute"].push(...traceIncludes);
  return nextConfig;
}
