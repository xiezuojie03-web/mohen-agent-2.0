import {expect,it} from 'vitest';
import {parseH1Candidate,parseDirectorCandidates,parseBeatCandidates} from '../../apps/web/lib/studio-creation';
// Pure candidate structure tests: these fixtures provide no transfer/spend authority.
const finding={motifCodes:['M1'],historicalQuestion:'question',understandingDelta:'delta',supportScope:'scope',limitations:['unknown']};
const plan={angle:'angle',points:['point'],cover:'cover',motif:'M1',directorDecisions:['choice']};
const beat={title:'title',narration:'narration',visual:'visual',directorTimecodeMs:0,provenanceRefs:['record-1']};
for(const bad of [{...finding,motifCodes:['invalid']},{...finding,historicalQuestion:''},{...finding,limitations:[3]}]) it('rejects incomplete H1 candidate '+JSON.stringify(bad),()=>{expect(parseH1Candidate(bad)).toBeNull();});
it('retains valid H1 boundaries',()=>{expect(parseH1Candidate(finding)).toEqual(finding);});
it('rejects malformed H2 before persisting a candidate',()=>{expect(parseDirectorCandidates({planA:{},planB:plan})).toBeNull();});
for(const bad of [null,{...beat,provenanceRefs:['invented']},{...beat,directorTimecodeMs:-1},{...beat,narration:{}},{...beat,provenanceRefs:[]}]) it('rejects bad H3 candidate '+JSON.stringify(bad),()=>{expect(parseBeatCandidates({beats:[bad]},['record-1'])).toBeNull();});
it('rejects reversed timecodes',()=>{expect(parseBeatCandidates({beats:[{...beat,directorTimecodeMs:100},beat]},['record-1'])).toBeNull();});
it('preserves an input reference without inventing an identity',()=>{expect(parseBeatCandidates({beats:[beat]},['record-1'])).toEqual([beat]);});
it('returns complete, structurally valid director candidates without attesting history',()=>{expect(parseDirectorCandidates({planA:plan,planB:{...plan,angle:'alternate'}})).toEqual({planA:plan,planB:{...plan,angle:'alternate'}});});
it('rejects a malformed saved plan',()=>{expect(parseDirectorCandidates({planA:{angle:'bad'},planB:plan})).toBeNull();});
it('resolves an exact 出处-only provenance ref back to the single source fact',()=>{
  const fact='正文事实。（出处：私有原件证据候选 · original-1 / read unit r1 / evidence e1）';
  const beats=parseBeatCandidates({beats:[{...beat,provenanceRefs:['私有原件证据候选 · original-1 / read unit r1 / evidence e1']}]},[fact]);
  expect(beats).toEqual([{...beat,provenanceRefs:[fact]}]);
});
it('resolves an exact snippet-only provenance ref back to the single source fact',()=>{
  const fact='正文事实。（出处：私有原件证据候选 · original-2）';
  const beats=parseBeatCandidates({beats:[{...beat,provenanceRefs:['正文事实。']}]},[fact]);
  expect(beats).toEqual([{...beat,provenanceRefs:[fact]}]);
});
it('rejects an ambiguous 出处 shared by two facts',()=>{
  const facts=['甲。（出处：共享出处）','乙。（出处：共享出处）'];
  expect(parseBeatCandidates({beats:[{...beat,provenanceRefs:['共享出处']}]},facts)).toBeNull();
});
it('rejects a truncated 出处 that is not an exact part of any fact',()=>{
  const fact='正文事实。（出处：私有原件证据候选 · original-3）';
  expect(parseBeatCandidates({beats:[{...beat,provenanceRefs:['私有原件证据候选']}]},[fact])).toBeNull();
  expect(parseBeatCandidates({beats:[{...beat,provenanceRefs:['出处：私有原件证据候选 · original-3']}]},[fact])).toBeNull();
});
it('resolves numbered provenance aliases deterministically to the exact input facts',()=>{
  const facts=['甲事实。（出处：original-a / read unit r1 / evidence e1）','乙事实。（出处：original-b）'];
  expect(parseBeatCandidates({beats:[{...beat,provenanceRefs:['[0]']}, {...beat,title:'第二章',directorTimecodeMs:8000,provenanceRefs:['1']}]},facts))
    .toEqual([{...beat,provenanceRefs:[facts[0]]},{...beat,title:'第二章',directorTimecodeMs:8000,provenanceRefs:[facts[1]]}]);
});
it('rejects out-of-range numbered aliases and corrupted verbatim provenance copies',()=>{
  const fact='在县境西南部。古名白苎里。（出处：私有原件证据候选 · shl-dmz-b6f030537b16.json.txt · Private original 84f942a5 / read unit b06d2a53-b459-3be7-c399-dcb8bcac03f5 / evidence 673886e8）';
  for(const ref of ['[2]','[-1]','[0.5]','在县境西南部。古名白苎里。（出处：私有原件证据候选 · shl-dmz-b6f030537b16.json.txt · Private original 84f942a5 / read unit b06d2a53-b459-3be7-c399-dcb8bcac03f5f / evidence 673886e8）'])
    expect(parseBeatCandidates({beats:[{...beat,provenanceRefs:[ref]}]},[fact])).toBeNull();
});
import {parseJson} from '../../apps/web/lib/studio-creation';
it('parses strict JSON without rewriting escaped quotes or backslashes',()=>{
  const text='{"visualStyle":{"style":"他说\\"好\\"","palette":"p\\\\q","shot":"s"},"soundtrack":{"plan":"x","note":"y"}}';
  expect(parseJson(text)).toEqual({visualStyle:{style:'他说"好"',palette:'p\\q',shot:'s'},soundtrack:{plan:'x',note:'y'}});
});
it('repairs unescaped ASCII double quotes inside a string value',()=>{
  const text='{"visualStyle":{"style":"以强化"可证实"的秩序感；对"古桥与水网"仅以远景","palette":"p","shot":"s"},"soundtrack":{"plan":"x","note":"y"}}';
  expect(parseJson(text)).toEqual({visualStyle:{style:'以强化"可证实"的秩序感；对"古桥与水网"仅以远景',palette:'p',shot:'s'},soundtrack:{plan:'x',note:'y'}});
});
it('returns null for text with no JSON object or with unrecoverable syntax',()=>{
  expect(parseJson('不是 JSON')).toBeNull();
  expect(parseJson('{"visualStyle":')).toBeNull();
  expect(parseJson('{"visualStyle":{"style":"节制的纪录片质感"},"soundtrack":{"plan":"静音 + 环境声"}\n')).toBeNull();
});
