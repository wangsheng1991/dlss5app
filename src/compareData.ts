export function getCompareFaq(lang: 'en' | 'zh-CN' | 'zh-TW'): Array<[string, string]> {
  if (lang === 'zh-CN') {
    return [
      ['应该为了 DLSS 5 从 RTX 30/40 升级到 RTX 50 吗？', '目前只有 RTX 50 系列（Blackwell）在 NVIDIA 已公布范围内被确认为支持 DLSS 5。RTX 40 系列仍标记为未确认，RTX 30/20 系列不在当前官方名单内。升级前请先在游戏追踪表确认你在玩的游戏是否已上线。'],
      ['对比里的硬件规格来自哪里？', '显存、芯片代号、CUDA 核心数、位宽、TDP 与发布日期均整理自公开规格表（参见各显卡详情页的来源链接），DLSS 5 支持状态来自 NVIDIA 公开公告。'],
      ['RTX 20/30/40 能运行独立的 DLSS 5 Studio 吗？', '可以分开看：游戏内 DLSS 5 与本地 DLSS 5 Studio 是两条独立轴。按当前公开说明，Studio 面向 Windows 10 1909+/11 与 RTX 20 系列及以上设计；详见 Studio 要求页。'],
      ['最多可以同时对比几张显卡？', '支持同时对比 2 到 3 张 GeForce RTX 显卡，并可通过页面 URL（?gpus=...）直接分享当前对比组合。'],
    ];
  }
  if (lang === 'zh-TW') {
    return [
      ['應該為了 DLSS 5 從 RTX 30/40 升級到 RTX 50 嗎？', '目前只有 RTX 50 系列（Blackwell）在 NVIDIA 已公佈範圍內被確認為支援 DLSS 5。RTX 40 系列仍標記為尚未確認，RTX 30/20 系列不在目前官方名單內。升級前請先在遊戲追蹤表確認你在玩的遊戲是否已上線。'],
      ['對比中的硬體規格來自哪裡？', '顯存、晶片代號、CUDA 核心數、位寬、TDP 與發布日期均整理自公開規格表（詳見各顯示卡證據頁的來源連結），DLSS 5 支援狀態來自 NVIDIA 公開公告。'],
      ['RTX 20/30/40 能執行獨立的 DLSS 5 Studio 嗎？', '可以分開看：遊戲內 DLSS 5 與本機 DLSS 5 Studio 是兩條獨立判斷軸。依目前公開說明，Studio 針對 Windows 10 1909+/11 與 RTX 20 系列以上設計；詳見 Studio 要求頁。'],
      ['最多可以同時比較幾張顯示卡？', '支援同時比較 2 到 3 張 GeForce RTX 顯示卡，並可透過網址（?gpus=...）直接分享目前的比較組合。'],
    ];
  }
  return [
    ['Should I upgrade from RTX 30/40 to RTX 50 for DLSS 5?', 'Only GeForce RTX 50 Series (Blackwell) is confirmed in NVIDIA’s published DLSS 5 scope. RTX 40 remains unconfirmed and RTX 30/20 sit outside the current official list. Check the games tracker first to confirm the titles you play have actually shipped the feature.'],
    ['Where do the hardware specifications come from?', 'VRAM, die, CUDA cores, memory bus, TDP and launch dates come from the reference spec sheets linked on each GPU evidence page; DLSS 5 statuses come from NVIDIA’s public announcements.'],
    ['Can RTX 20, 30 or 40 GPUs run independent DLSS 5 Studio?', 'Yes — that is a separate track from in-game DLSS 5. Studio targets Windows 10 1909+/11 with RTX 20 Series or newer; check the Studio requirements page for the full breakdown and driver note.'],
    ['How many GPUs can I compare at once?', 'Compare 2 or 3 GeForce RTX models side by side. The selected GPUs are stored in the URL query parameter (?gpus=...) so any matchup can be shared directly.'],
  ];
}
