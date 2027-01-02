// Approved DLSS 5 game-style comparisons; original frame vs neural lighting & material conversion.
const cases = [
  {
    id: "game-cyber-1",
    before: "/examples/game-style/game-cyber-1-before.jpg",
    after: "/examples/game-style/game-cyber-1-after.jpg",
    width: 1536,
    height: 1024,
    aspectClass: "aspect-[3/2]",
    names: ["Cyberpunk · neon reflections & shading", "赛博朋克 · 霓虹反射与光影", "賽博龐克 · 霓虹反射與光影"],
    notes: [
      "Preserves pose and framing while re-rendering wet-asphalt reflections and character shading.",
      "保留构图与姿态，重绘潮湿路面反射与写实角色光影。",
      "保留構圖與姿態，重繪潮濕路面反射與寫實角色光影。",
    ],
  },
  {
    id: "game-fantasy-1",
    before: "/examples/game-style/game-fantasy-1-before.jpg",
    after: "/examples/game-style/game-fantasy-1-after.jpg",
    width: 1536,
    height: 1024,
    aspectClass: "aspect-[3/2]",
    names: ["Fantasy RPG · forged steel & volumetric light", "奇幻 RPG · 盔甲高光与体积光", "奇幻 RPG · 盔甲高光與體積光"],
    notes: [
      "Adds torchlight specular glint, moonlight shafts, and wet stone reflections without shifting the silhouette.",
      "在不改变构图的前提下增强火把反光、大教堂体积光与精钢盔甲材质。",
      "在不改變構圖的前提下增強火把反光、大教堂體積光與精鋼盔甲材質。",
    ],
  },
  {
    id: "game-sci-fi-1",
    before: "/examples/game-style/game-sci-fi-1-before.jpg",
    after: "/examples/game-style/game-sci-fi-1-after.jpg",
    width: 1536,
    height: 1024,
    aspectClass: "aspect-[3/2]",
    names: ["Sci-Fi · armor metal & rim lighting", "科幻 · 金属材质与边缘光", "科幻 · 金屬材質與邊緣光"],
    notes: [
      "Upgrades flat surfaces to brushed alloy and physically accurate specular highlights.",
      "将平淡表面升级为拉丝合金与物理级高光反射。",
      "將平淡表面升級為拉絲合金與物理級高光反射。",
    ],
  },
] as const;

export default function HomeComparisons({ lang }: { lang: string }) {
  const i = lang === 'zh-CN' ? 1 : lang === 'zh-TW' ? 2 : 0;
  const copy = [
    {
      title: 'DLSS 5 Game Style: lighting and materials',
      intro: 'Original game frames in, neural lighting and PBR material depth out. Compare reflections, armor metal, foliage, and character shading side by side. These are independent visual style examples, not official NVIDIA runtime captures.',
      before: 'Input · original game frame',
      after: 'Output · DLSS 5 game style',
      note: 'Static visual style examples: AI may refine fine textures and lighting. They do not represent in-game FPS benchmarks.',
      cta: 'Explore DLSS 5 Studio & Local Suite →',
      more: 'Check all 31 RTX GPU records →',
    },
    {
      title: 'DLSS 5 游戏风格：光照与材质重塑',
      intro: '输入原始游戏画面，输出神经渲染级光照、反射与 PBR 材质质感。横向对比赛博朋克、奇幻与科幻场景的真实观感变化（独立风格转换示例，非官方游戏内实机跑分）。',
      before: '输入 · 原始游戏画面',
      after: '输出 · DLSS 5 游戏风格',
      note: '静态风格转换示例：AI 会增强材质细节与光影层次，不代表游戏内实时帧率跑分。',
      cta: '前往 DLSS 5 Studio 本地工具中心 →',
      more: '查看 31 款 RTX 显卡兼容列表 →',
    },
    {
      title: 'DLSS 5 遊戲風格：光照與材質重塑',
      intro: '輸入原始遊戲畫面，輸出神經渲染級光照、反射與 PBR 材質質感。橫向對比賽博龐克、奇幻與科幻場景的真實觀感變化（獨立風格轉換示例，非官方遊戲內實機跑分）。',
      before: '輸入 · 原始遊戲畫面',
      after: '輸出 · DLSS 5 遊戲風格',
      note: '靜態風格轉換示例：AI 會增強材質細節與光影層次，不代表遊戲內即時幀率跑分。',
      cta: '前往 DLSS 5 Studio 本機工具中心 →',
      more: '查看 31 款 RTX 顯卡相容列表 →',
    },
  ][i];
  const prefix = `/${lang}`;
  return (
    <section id="enhancement-examples" className="py-16 px-6 bg-surface-container-low" aria-labelledby="comparison-heading">
      <div className="max-w-6xl mx-auto">
        <h2 id="comparison-heading" className="text-3xl md:text-4xl font-bold mb-5">{copy.title}</h2>
        <p className="text-on-surface-variant leading-relaxed mb-8 max-w-3xl">{copy.intro}</p>
        <div className="grid grid-cols-1 gap-8">
          {cases.map((item) => (
            <figure key={item.id} data-home-comparison={item.id} className="rounded-xl overflow-hidden border border-white/10 bg-surface-container">
              <div className="grid grid-cols-2 text-center text-xs p-3 gap-2">
                <span>{copy.before}</span>
                <span className="text-primary font-semibold">{copy.after}</span>
              </div>
              <a href={`${prefix}/visual-enhancer`} className="grid grid-cols-1 md:grid-cols-2 gap-1 bg-black group">
                <img
                  src={item.before}
                  alt={`${item.names[i]} — ${copy.before}`}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                  className={`w-full ${item.aspectClass} block object-cover`}
                />
                <img
                  src={item.after}
                  alt={`${item.names[i]} — ${copy.after}`}
                  width={item.width}
                  height={item.height}
                  loading="lazy"
                  decoding="async"
                  className={`w-full ${item.aspectClass} block object-cover`}
                />
              </a>
              <figcaption className="p-4">
                <strong>{item.names[i]}</strong>
                <p className="mt-2 text-sm text-on-surface-variant">{item.notes[i]}</p>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="text-sm text-on-surface-variant leading-relaxed mt-6">{copy.note}</p>
        <div className="flex flex-wrap gap-5 mt-6">
          <a className="text-primary font-bold underline" href={`${prefix}/studio`}>{copy.cta}</a>
          <a className="text-primary underline" href={`${prefix}/supported-cards`}>{copy.more}</a>
        </div>
      </div>
    </section>
  );
}
