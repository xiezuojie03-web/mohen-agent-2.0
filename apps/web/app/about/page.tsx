import Link from "next/link";

export const metadata = { title: "关于与帮助 · 墨痕" };

// 公开信息页（D-02 Owner 裁决 2026-12-06）：承接全局页尾信息条的必要公开入口
// ——关于 / 帮助 / 来源与权利 / 隐私。单页多锚点，不使用治理页 /admin/sources 充当公开来源页。
// 本页只陈述当前真实能力与边界；未实现的能力如实标注，不承诺未来功能。
export default function AboutPage() {
  return (
    <main className="mo-about">
      <header className="mo-about__head">
        <p className="mo-about__eyebrow">墨痕 MoHen</p>
        <h1>关于与帮助</h1>
        <p className="mo-about__lead">在广阔的历史知识中，探寻当下生活的乐趣与意义。</p>
      </header>

      <nav className="mo-about__toc" aria-label="本页目录">
        <a href="#about">关于</a>
        <a href="#help">帮助</a>
        <a href="#rights">来源与权利</a>
        <a href="#privacy">隐私说明</a>
      </nav>

      <section id="about" className="mo-about__section">
        <h2>关于墨痕</h2>
        <p>
          墨痕是一个把历史资料整理成可探索、可创作、可观看的作品的工作台。它由六个工作面组成：
          首页（HOME）、探索（EXP）、创作（Studio）、观看（WATCH）、运营管理（Admin）与个人空间。
        </p>
        <p>
          平台在全站只有一个墨痕助手入口，遵循「全局视野优先于当前页面情境」的原则：
          它了解你在墨痕中的整体脉络，而不只是当前这一屏。
        </p>
      </section>

      <section id="help" className="mo-about__section">
        <h2>帮助</h2>
        <ul>
          <li>
            <strong>浏览</strong>：首页按策展视角呈现作品与知识线索，可从任意卡片进入探索或观看。
          </li>
          <li>
            <strong>探索</strong>：在探索工作面里按对象、证据与时间关系推进，可返回原位置。
          </li>
          <li>
            <strong>创作</strong>：在创作工作面用一句话提出委托，平台会在后台建立研究底稿并记录回执。
          </li>
          <li>
            <strong>观看</strong>：观看工作面只呈现已经正式发布、且当前仍具备消费资格的作品修订。
          </li>
          <li>
            <strong>演示模式</strong>：演示入口为独立页面 <Link href="/demo">/demo</Link>
            。演示数据全部为模拟，只保存在当前浏览器会话，不写入真实业务记录。
          </li>
        </ul>
        <p className="mo-about__note">
          当前真实知识库只覆盖有限专题；没有资料支撑的题材，墨痕会如实说明「还没有」，不会编造内容。
        </p>
      </section>

      <section id="rights" className="mo-about__section">
        <h2>来源与权利</h2>
        <ul>
          <li>每条知识都保留精确来源、版本与定位，来源透明可回查。</li>
          <li>原件按来源权利与用途逐项核验；没有明确授权的内容不进入公开阅读。</li>
          <li>作品消费与媒体展示按发布指针、精确修订与逐动作许可校核。</li>
          <li>撤权后新的访问请求会被拒绝；已交付的字节具有不可逆边界，平台不隐瞒这一限制。</li>
        </ul>
        <p className="mo-about__note">
          来源治理记录由具备权限的运营角色在后台处理，不通过公开页面提供。
        </p>
      </section>

      <section id="privacy" className="mo-about__section">
        <h2>隐私说明</h2>
        <ul>
          <li>账号信息用于登录、身份识别与个人空间，不用于向无关第三方披露。</li>
          <li>演示模式不读取真实账户数据，演示产生的记录只存在于当前浏览器会话。</li>
          <li>个人空间的兴趣、收藏与札记属于私有数据，读取需经本人授权范围。</li>
          <li>个人数据导出与彻底删除能力仍在建设；在该能力开放前，平台不宣称已支持。</li>
        </ul>
      </section>
    </main>
  );
}
