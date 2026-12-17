// S-01（B3图册V1.4 §3.4 / 体验合同§5.1 / B3 V1.21 §11.5.11.3—§11.5.11.5）：
// Studio 五阶段与 U0—U4 决策关口。全部由真实页面状态派生：打开页面不等于确认；
// U 门与 D00—D05、G0—G5 独立资格不混淆。
//
// §11.5.11.5 纠偏（U1/U3/U4 独立）：
// - U1 只由「用户明确接受当前证据边界」确认；「生成方案」是 U1 之后的后续操作，不等于 U1。
// - U3 只在「创作」阶段对精确 WorkRevision 明确确认并保存后成立；不由 Work 存在或提交动作代替。
// - U4 只在「交付」阶段对预检通过的精确 Revision 明确授权提交后成立；不代表审核通过或发布。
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
  /** §11.5.11.3 B.7：用户显式「接受当前证据边界并进入认识」。生成方案不是 U1。 */
  evidenceAccepted: boolean;
  directionAdopted: boolean;
  directionReturned: boolean;
  /** §11.5.11.3 D.7：创作阶段对精确 WorkRevision 确认并保存成功。 */
  versionSaved: boolean;
  /** §11.5.11.3 E.7：交付阶段对精确 Revision 明确授权提交且服务端受理。 */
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
    confirmHint: "委托提交并收到真实 Project／研究任务回执后确认；打开页面或未提交的输入不算确认。",
    returnHint: "修改委托可直接继续补充；「重新开始另一部作品」可清空并回到本关口。",
  },
  {
    key: "U1",
    stage: "研究",
    label: "U1 研究充分性",
    confirmHint: "点「接受当前证据边界，进入认识」后确认；生成方案是后续操作，不等于本关口。",
    returnHint: "继续补充来源、暂停或停止研究都不确认本关口；研究暂停时显示依赖HOLD。",
  },
  {
    key: "U2",
    stage: "认识",
    label: "U2 认识与方向确认",
    confirmHint: "采纳一个导演方向并收到选择回执后确认；打开或预览方案不算确认。",
    returnHint: "可比较另一方案；取消比较属于拒绝返回；也可回研究补证。",
  },
  {
    key: "U3",
    stage: "创作",
    label: "U3 作品版本确认",
    confirmHint: "在创作阶段对当前精确修订点「确认并保存此版本」后确认；只创建作品或打开交付页都不算。",
    returnHint: "内容变化需重新确认版本；保存失败不确认本关口，历史版本不被覆盖。",
  },
  {
    key: "U4",
    stage: "交付",
    label: "U4 交付授权",
    confirmHint: "对预检通过的精确修订明确「授权提交」并被服务端受理后确认；不代表审核通过或公开发布。",
    returnHint: "任一必要项 HOLD／UNKNOWN 时禁用授权；被退回修改时回到创作。",
  },
];

export function deriveUGates(input: UGateInputs): UGate[] {
  const statuses: UGateStatus[] = [
    input.userSentDelegation ? "confirmed" : "pending",
    input.evidenceAccepted ? "confirmed" : input.researchHold ? "hold" : "pending",
    input.directionAdopted
      ? "confirmed"
      : input.researchHold
        ? "hold"
        : input.directionReturned
          ? "rejected"
          : "pending",
    input.versionSaved ? "confirmed" : input.researchHold ? "hold" : "pending",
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
  if (input.evidenceAccepted || input.plansExist) return 2;
  if (input.userSentDelegation) return 1;
  return 0;
}
