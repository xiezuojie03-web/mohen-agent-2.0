import { redirect } from "next/navigation";
import { getSession } from "../../lib/session";
import PersonalSpaceWorkbench from "./PersonalSpaceWorkbench";

export const metadata = { title: "个人空间 · 墨痕" };

// 个人空间为账户级工作面（体验合同§7）：服务端先确认会话，五区域页面结构由客户端工作面组件承载。
export default async function PersonalPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return <PersonalSpaceWorkbench />;
}
