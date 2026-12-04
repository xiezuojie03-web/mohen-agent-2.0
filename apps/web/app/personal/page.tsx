import { redirect } from "next/navigation";
import { getSession } from "../../lib/session";

export const metadata = { title: "个人空间 · 墨痕" };

// 个人空间为账户级工作面（体验合同§1.2经账户入口进入），先由服务端确认会话。
// 本轮 STC-01 仅建立入口与诚实空态，功能在后续批次接入。
export default async function PersonalPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <div className="mo-placeholder">
      <span className="mo-placeholder__eyebrow">Personal Space</span>
      <h1 className="mo-placeholder__title">个人空间</h1>
      <p className="mo-placeholder__desc">
        你的研究、收藏与创作记录将在这里汇聚。个人空间功能将在后续批次接入。
      </p>
      <span className="mo-placeholder__note">入口已就绪 · 功能建设中</span>
    </div>
  );
}
