/** 把后端原因码翻成运营看得懂的一句话。
 *
 * 失败必须说清「为什么没生效」，但不能把英文原因码原样丢给运营；未登记的原因码
 * 仍原样返回（加前缀），不吞掉真实信息。
 */
const REASON_TEXT: Record<string, string> = {
  // 身份与角色
  forbidden: "登录身份或角色不够，本动作不放行",
  login_required: "需要登录后再操作",
  operator_required: "本动作需要运营或审核身份",
  owner_required: "本动作只能由 Owner 本人执行（账户邮箱须与 OWNER_EMAIL 一致，且具备成员/创作/运营/审核四形态）",
  owner_not_configured: "服务端未配置 OWNER_EMAIL，Owner 动作一律失败关闭",
  principal_unavailable: "当前账户没有可用的主体身份，无法提交或处置权限",

  // 表单与参数
  reason_required: "必须填写理由",
  note_required: "必须填写说明",
  purpose_required: "必须填写用途",
  invalid_request_id: "请求编号无效",
  invalid_decision: "决定类型无效",
  invalid_action: "动作不在允许范围内",
  invalid_email: "邮箱格式无效",
  invalid_severity: "严重度不在允许范围",
  invalid_gate_code: "门编码不在允许范围",
  invalid_rule_code: "规则编码无效",
  empty_rule_code: "规则编码不能为空",
  basis_required: "必须填写治理依据",
  project_required: "项目类动作必须指定具体项目，这条申请没有项目，不能批准",
  project_not_applicable: "平台类动作不应绑定项目",
  project_not_found: "指定的项目不存在",

  // 流程顺序
  verification_required: "尚未核验，必须先核验再批准",
  self_verification_forbidden: "申请人不能核验自己的申请",
  self_decision_forbidden: "不能决定自己提交的申请",
  request_not_open: "这条申请已处理过，不再是待决定状态",
  request_not_found: "找不到这条申请",
  membership_not_found: "找不到这条成员资格",
  grant_not_found: "找不到这条授权",
  invite_not_found: "找不到这份邀请",
  invite_email_mismatch: "接受者邮箱与邀请邮箱不一致",
  invite_expired: "邀请已过期",

  // 并发与重复
  version_conflict: "这条记录已被改动（版本不一致），请刷新后重试",
  membership_already_active: "该主体在这个项目已有有效成员资格",
  grant_already_active: "该主体已有同动作的有效授权",
  not_found: "找不到对应记录",
};

export function explainReason(reason: string | null | undefined): string {
  const code = (reason ?? "").trim();
  if (!code) return "未生效（后端未返回原因）";
  const text = REASON_TEXT[code];
  return text ? `${text}（${code}）` : `未生效：${code}`;
}
