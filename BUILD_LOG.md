# BUILD LOG — ai-emr-qa

## 專案基本資訊

| 欄位 | 內容 |
|------|------|
| 專案名稱 | AI 病歷品質審查系統 |
| 縮寫代號 | ai-emr-qa |
| 建立日期 | 2026-06-15 |
| 技術棧 | React + Vite + Tailwind v4 (inline styles) |
| Base URL | /ai-emr-qa/ |
| Dev port | 5174 |

## 背景與需求

**業務情境**：醫院病歷品質管理部門，需要對心臟內科 Progress Note 進行 AI 輔助品質審查，找出記錄不完整的病歷並提供改善建議。

**POC 範圍（第一階段）**：
- 科別：心臟內科（固定）
- 病歷類型：Progress Note
- AI 功能：六項評分 + 評分理由 + 改善建議 + RAG 架構驗證

**六項評分維度**：
1. 主訴與現病史
2. 生命徵象記錄
3. 身體檢查記錄
4. 診斷評估一致性
5. 治療計劃合理性
6. 追蹤計劃完整性

**達標線**：80分（`SCORE_TARGET`）

## 功能清單

### v1（2026-06-15 初建）
- [x] 排程設定畫面（ScheduleScreen）
  - 科別固定 + 病歷類型固定
  - 日期區間篩選，預設當月
  - 待審病歷預覽列表
  - 快速測試（3筆）+ 批次審查按鈕
  - RAG 架構說明 sidebar
  - 知識庫狀態 sidebar
  - 六項評分維度說明 sidebar
- [x] 執行審查畫面（ProcessingScreen）
  - Streaming 模擬：案件逐一出現 → spinner → 分數填入
  - 進度條 + header 計數
  - CaseCard：分數圓圈 + mini score bars + 詳細按鈕
  - 審查完成後顯示批次摘要報告（SummaryReport）
- [x] 案件詳細 Modal（CaseDetailModal）
  - 兩 tab：評分明細 / 原始病歷
  - ScoreBar：評分 + 進度條 + AI 推論文字
  - 發現問題清單 + 改善建議清單

## 資料架構

```
mockData.js
├── SCORE_KEYS[]          六個維度名稱
├── SCORE_TARGET          達標分數（80）
├── BATCH_CASES[]         10 筆完整案件
│   ├── 高品質 3 筆（85-92分）
│   ├── 中品質 4 筆（71-78分）
│   └── 低品質 3 筆（38-64分）
├── QUICK_CASES[]         快速測試 3 筆（good/poor/medium mix）
└── RAG_KNOWLEDGE_BASE[]  5 個知識庫來源
```

**單一案件欄位**：
```js
{
  id, chartNo, name, age, gender, physician, noteDate,
  diagnosis, overallScore,
  scores: { [SCORE_KEY]: number },
  issues: string[],
  suggestions: string[],
  reasoning: { [SCORE_KEY]: string },
  note: string   // 完整 Progress Note 原文
}
```

## UI 架構決策

| 決策 | 理由 |
|------|------|
| Streaming 模擬用 `useEffect` + `currentIdx` chain | 視覺感受接近真實 AI 逐案處理，比一次全顯示更有說服力 |
| Modal 而非新頁面顯示詳細 | 案件數量少，context 不需要完整頁面；modal 返回快 |
| Inline styles 全用 | Tailwind v4 class 在 Vite 環境不穩定，inline 100% 可控 |
| SummaryReport 在處理結束後才顯示 | 先聚焦串流體驗，完成再給統計 |
| RAG 架構圖放排程頁 sidebar | 展示 AI 技術含量，給決策者看的同時不干擾操作主流程 |

## 問題記錄

| # | 問題 | 解法 |
|---|------|------|
| 1 | `npm create vite@latest` 失敗：`NODE_OPTIONS` 指向不存在的 temp CJS 檔 | 複製 ai-icd-coder 目錄作為基底，清空 src/ 再重建 |
| 2 | Dev server 顯示 `/ai-icd-coder/` 路徑 | `vite.config.js` 的 `base` 改為 `/ai-emr-qa/` |
| 3 | `index.html` 標題遺留 `2026-06-ai-icd-coder` | 手動修正為 `AI 病歷品質審查系統` |

## UI 版本迭代

| 版本 | 日期 | 主要變更 |
|------|------|----------|
| v1.0 | 2026-06-15 | 初建：排程頁 + 執行頁 + 詳細 Modal + 全部 mock data |

## 參考資源

- 視覺設計系統：`/Users/michaelchang/Desktop/MR-Agent/skills/ai-review-interface/SKILL.md`（視覺設計系統章節）
- 前一個 prototype：`/Users/michaelchang/Desktop/MR-Agent/projects/2026-06-ai-icd-coder/`
