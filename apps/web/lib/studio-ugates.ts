// S-01（B3图册V1.4 §3.4 / 体验合同§5.1）：Studio 五阶段与 U0—U4 决策关口。
// 全部由真实页面状态派生：打开页面不等于确认；U 门与 D00—D05、G0—G5 独立资格不混淆。
export type UGateKey = "U0" | "U1" | "U2" | "U3" | "U4";
export type UGateStatus = "pending" | "confirmed" | "rejected" | "hold";

export const STAGE_LABELS = ["委托", "研究", "认识", "创作", "交付"] as const;

export interface UGate {
  key: UGateKey;
  stage: string;
  label: string;
  status: UGateStatus;
  statusLabel: string;
  confirmHint: string;
  returnHint: string;
}

export interface UGateInputs {
  userSentDelegation: boolean;
  researchHold: boolean;
  directionRequested: boolean;
  directionAdopted: boolean;
  directionReturned: boolean;
  versionSaved: boolean;
  submitted: boolean;
}

const STATUS_LABELS: Record<UGateStatus, string> = {
  pending: "待确认",
  confirmed: "已确认",
  rejected: "拒绝返回",
  hold: "依赖HOLD",
};

const GATE_DEFS: Array<{
  key: UGateKey;
  stage: string;
  label: string;
  confirmHint: string;
  returnHint: string;
}> = [
  {
    key: "U0",
    stage: "委托",
    label: "U0 委托确认",
    confirmHint: "发出第一句委托后确认；只是打开页面不算确认。",
    returnHint: "修改委托可直接继续对话；「重新开始另一部作品」可清空并回到本关口。",
  },
  {
    key: "U1",
    stage: "研究",
    label: "U1 研究充分性",
    confirmHint: "点「生成方案」即表示研究材料已足够、同意进入认识。",
    returnHint: "继续提问可以补充研究；研究暂停时本关口显示依赖HOLD。",
  },
  {
    key: "U2",
    stage: "认识",
    label: "U2 认识与方向确认",
    confirmHint: "点「采纳方案」后确认方向。",
    returnHint: "可比较另一方案；取消比较属于拒绝返回；也可回研究补证。",
  },
  {
    key: "U3",
    stage: "创作",
    label: "U3 作品版本确认",
    confirmHint: "「提交审核」会先保存当前作品版本（不可变修订），再进入交付。",
    returnHint: "提交前可继续修改分镜与标题；已保存的旧版本不会被覆盖。",
  },
  {
    key: "U4",
    stage: "交付",
    label: "U4 交付授权",
    confirmHint: "提交被受理后确认；只授权受控提交，不代表审核通过或公开发布。",
    returnHint: "被退回修改时回到创作；运营审核与发布是后续独立环节。",
  },
];

export function deriveUGates(input: UGateInputs): UGate[] {
  const statuses: UGateStatus[] = [
    input.userSentDelegation ? "confirmed" : "pending",
    input.directionRequested ? "confirmed" : input.researchHold ? "hold" : "pending",
    input.directionAdopted
      ? "confirmed"
      : input.researchHold
        ? "hold"
        : input.directionReturned
          ? "rejected"
          : "pending",
    input.versionSaved || input.submitted ? "confirmed" : input.researchHold ? "hold" : "pending",
    input.submitted ? "confirmed" : input.researchHold ? "hold" : "pending",
  ];
  return GATE_DEFS.map((def, i) => ({
    ...def,
    status: statuses[i],
    statusLabel: STATUS_LABELS[statuses[i]],
  }));
}

export function deriveActiveStage(
  input: UGateInputs & { plansExist: boolean; beatsExist: boolean },
): number {
  if (input.submitted || input.versionSaved) return 4;
  if (input.beatsExist || input.directionAdopted) return 3;
  if (input.plansExist) return 2;
  if (input.userSentDelegation) return 1;
  return 0;
}
