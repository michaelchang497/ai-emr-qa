---
name: ai-emr-qa
description: 建構「AI 批次審查 + 專家確認 + 送出」的醫療病歷品質管理系統 React prototype。當任務涉及：多 Agent 串接分析、人工審查對照 AI 結果、評分 + 調整介面、批次審查工作流程，就主動套用這套架構。不限醫療領域，任何「AI 跑批次 → 人工確認 → 送外部系統」流程皆適用。
---

# AI EMR QA System — 架構設計指南

沉澱自 `2026-06-ai-emr-qa` 專案（心臟內科 Progress Note 品質審查 POC）。核心模式：**Multi-Agent 批次分析 → 專家人工確認 → 外部系統送出**。

---

## 完整畫面流程

```
ScheduleScreen          排程設定（選日期區間、預覽筆數）
    ↓ 開始批次審查
ProcessingScreen        AI 批次分析（串流逐筆顯示）
    ↓ 進行專家審查
ExpertReviewScreen      三欄專家審查（原始資料 | AI 結果 | 人工評分）
    ↓ 全部認可後送出
Success 畫面            傳送成功 + 統計摘要

側路：
ScheduleScreen → ModelValidationScreen   單筆 3-Agent 驗證模式
```

---

## 核心技術模式

### 1. Multi-Agent Streaming 動畫

最複雜、最值得複用的部分。用 setTimeout 鏈模擬三隻 Agent 依序執行。

**State 架構**
```js
const [phase, setPhase] = useState('select')          // select | running | done
const [stepStatus, setStepStatus] = useState({        // 5 個步驟各自狀態
  load: 'pending', agent1: 'pending', agent2: 'pending', agent3: 'pending', output: 'pending'
})
const [agentStatus, setAgentStatus] = useState({      // 右側 sidebar 卡片狀態
  agent1: 'pending', agent2: 'pending', agent3: 'pending'
})
```

**清理機制（關鍵）**
```js
const timeoutsRef = useRef([])
const timerRef = useRef(null)

function schedule(fn, ms) {
  const id = setTimeout(fn, ms)
  timeoutsRef.current.push(id)
}

function resetStreaming() {
  timeoutsRef.current.forEach(clearTimeout)
  clearInterval(timerRef.current)
  // reset all states...
}

useEffect(() => () => {
  timeoutsRef.current.forEach(clearTimeout)
  clearInterval(timerRef.current)
}, [])
```

**時間軸（範例，可依需求調整）**
```
t=50ms    Step 0 load 開始
t=450ms   Step 0 done
t=700ms   Agent 1 開始（格式檢查）→ 3 條 log 各約 350ms
t=2300ms  Agent 2 開始（分流/分類）→ 2 條分析 + 分類結果
t=3800ms  Agent 3 開始（RAG + 六維評分）→ RAG log + 每維 500ms
t≈9000ms  Output done，phase = 'done'
```

**Agent 定義常數**
```js
const AGENTS = [
  { id: 'agent1', num: 1, name: '格式檢查 Agent',
    model: 'claude-haiku-4-5', color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
  { id: 'agent2', num: 2, name: '病歷分流 Agent',
    model: 'claude-haiku-4-5', color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
  { id: 'agent3', num: 3, name: '品質分析 Agent',
    model: 'claude-sonnet-4-6', color: '#4f46e5', bg: '#eef2ff', border: '#c7d2fe' },
]
```

---

### 2. Expert Review 三欄佈局

最重要的 UI 模式：同時呈現原始資料、AI 結果、人工介入介面。

**Grid 結構**
```
body = grid: '220px 1fr'          左側名單 | 右側主區
right = grid: '1fr 1fr 1fr'       原始資料 | AI 結果 | 人工評分
```

每欄都是獨立 `overflowY: auto`，高度鎖在 `calc(100vh - 60px)`。

**欄一：原始資料**
用 `generateNote(caseData)` 動態產生格式化文字（`<pre>` 呈現），根據 case scores 決定顯示內容（scores 低則顯示格式不完整的版本）。

**欄二：AI 審查結果**
- 總分卡片（顏色對應評分）
- 各維度分數 + 進度條
- issues 清單（紅色 border-left）
- suggestions 清單（黃色 border-left）

**欄三：專家評分**
```js
// 每個維度：AI 分數（唯讀）+ −/＋ 調整 + 推理說明 + 已調整 badge
const aiScore = caseData.scores[dim]
const exScore = expertScores[caseId]?.[dim]     // undefined = 未調整，用 AI 值
const display = exScore !== undefined ? exScore : aiScore
const modified = exScore !== undefined && exScore !== aiScore
```

推理說明從 `caseData.reasoning[dim]` 取，放在左側 border-left 灰底框。

---

### 3. 修改追蹤 + Batch Approve

**狀態**
```js
const [expertScores, setExpertScores] = useState({})   // {caseId: {dim: score}}
const [comments,     setComments]     = useState({})   // {caseId: string}
const [approved,     setApproved]     = useState(new Set())
const [checked,      setChecked]      = useState(new Set())
```

**左側名單的修改 icon**
```js
const hasScoreMod = Object.entries(expertScores[cas.id] ?? {})
  .some(([dim, val]) => val !== cas.scores[dim])
const hasComment  = !!(comments[cas.id]?.trim())
const isModified  = hasScoreMod || hasComment
// → 顯示 <PenLine size={9} color="#d97706" /> amber icon
```

**批次認可邏輯**
```js
function approveCases(ids) {
  setApproved(p => { const n = new Set(p); ids.forEach(id => n.add(id)); return n })
  setChecked(new Set())
  const next = cases.find(x => !ids.includes(x.id) && !approved.has(x.id))
  if (next) setSelected(next.id)   // 自動跳到下一筆待審
}
```

**送出按鈕條件**：`allApproved = approved.size === cases.length` 才顯示。

---

### 4. 評分系統設計

**0–5 整數制**（非百分比）
```js
function sc(s)  { return s >= 4 ? '#059669' : s >= 3 ? '#d97706' : '#dc2626' }
function sb(s)  { return s >= 4 ? '#ecfdf5' : s >= 3 ? '#fffbeb' : '#fef2f2' }
function sbr(s) { return s >= 4 ? '#6ee7b7' : s >= 3 ? '#fde68a' : '#fecaca' }

// 進度條寬度：score / 5 * 100%（不是 score%）
```

**mockData 結構**（每個 case 必須有）
```js
{
  id, chartNo, name, age, gender, noteDate, diagnosis, physician,
  overallScore,          // float，SCORE_KEYS 平均
  scores: {              // 各維度 0–5 整數
    'SOAP格式完整性': 4,
    // ...
  },
  reasoning: {           // 各維度 AI 推理說明（一句話）
    'SOAP格式完整性': 'S/O/A/P 四段完整...',
    // ...
  },
  issues: [],            // 問題清單（字串陣列）
  suggestions: [],       // 改善建議（字串陣列）
}
```

---

### 5. 視覺設計規範

> 全部用 inline styles，不用 Tailwind class。POC 環境下可快速調整、不需設定。

#### 顏色系統

**語意色**
```
Indigo  #4f46e5 / bg #eef2ff / border #c7d2fe   AI 系統主色（header、主要按鈕、強調）
Teal    #0d9488 / bg #f0fdfa / border #99f6e4    最終送出動作（Submit）
Amber   #d97706 / bg #fffbeb / border #fde68a    警告、修改標記、中等分數（3分）
Red     #dc2626 / bg #fef2f2 / border #fecaca    錯誤、低分（<3分）、issues
Green   #059669 / bg #ecfdf5 / border #6ee7b7    通過、認可、完成、高分（>=4分）
```

**中性色（文字 + 邊框）**
```
#1e293b   主標題、強調文字
#334155   內文
#475569   次要內文
#64748b   label、說明文字
#94a3b8   muted、placeholder
#cbd5e1   disabled 文字
#e2e8f0   標準邊框
#f1f5f9   細分隔線、hover 邊框
#f8fafc   card 內 section bg
#f1f5f9   頁面背景
```

#### 字體層級

```
9px  / w700   維度編號 badge、極小 label
10px / w600   section 標題（uppercase）、metadata tag
10px / w800   section 標題（uppercase + letter-spacing: 0.1em）
11px / w500   body 次要、病歷資訊副文字
12px / w600   form label、sidebar 說明
13px / w600   primary body、按鈕次要、患者姓名
13px / w700   按鈕主要、導航文字
14px / w600   CTA 按鈕文字
15px / w700   header 品牌名稱
18px / w800   中型統計數字
22px / w700   頁面標題 (h1)
24px / w800   summary 卡片大數字
26px / w900   expert review 分數顯示
```

**Section 標題（uppercase label）固定寫法**
```js
fontSize: '10px', fontWeight: 800, color: '#94a3b8',
textTransform: 'uppercase', letterSpacing: '0.1em'
```

#### Border Radius

```
4px     極小 badge（dim number）
5px     diagnosis tag
6px     score badge（expert panel）
7px     input 欄位、小型 card section
8px     一般按鈕、agent 卡內部
9px     CTA approve 按鈕
10px    info box、card 內 section
12px    列表卡片
14px    主要 card
20px    success modal
50%     圓形 icon 容器
99px    pill / status badge
```

#### 陰影

```js
// Header
boxShadow: '0 1px 3px rgba(0,0,0,0.06)'
// 標準卡片
boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
// Indigo 主要按鈕
boxShadow: '0 2px 8px rgba(79,70,229,0.3)'
// Indigo 次要按鈕（approve）
boxShadow: '0 2px 8px rgba(79,70,229,0.25)'
// Teal submit 按鈕
boxShadow: '0 2px 8px rgba(13,148,136,0.3)'
// Success modal
boxShadow: '0 4px 24px rgba(0,0,0,0.08)'
// Popover
boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
```

---

### 6. 互動設計規範

#### 頁面骨架（每個 screen 固定結構）

```jsx
<div style={{ minHeight: '100vh', background: '#f1f5f9', display: 'flex', flexDirection: 'column' }}>
  <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>

  {/* Header — 固定 60px */}
  <header style={{
    background: '#fff', borderBottom: '1px solid #e2e8f0',
    padding: '0 32px', height: '60px',
    display: 'flex', alignItems: 'center', gap: '12px',
    flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  }}>
    {/* logo icon 30x30 borderRadius:8px bg:indigo */}
    {/* 品牌文字 15px/w700 #1e293b */}
    {/* 分隔線 1px h:20px bg:#e2e8f0 */}
    {/* 返回按鈕 / 頁面名稱 */}
    {/* 右側：狀態 badge + CTA */}
  </header>

  {/* 進度條（批次處理 screen 專用）*/}
  <div style={{ height: '3px', background: '#e2e8f0', flexShrink: 0 }}>
    <div style={{ height: '100%', width: `${progress * 100}%`,
      background: '#4f46e5', transition: 'width 0.4s ease' }} />
  </div>

  {/* Main */}
  <main style={{ flex: 1, padding: '24px 32px', ... }}>
    ...
  </main>
</div>
```

#### Transition 對照表

```
'background 0.15s'                   button hover（快速）
'all 0.2s'                           CTA 按鈕（多屬性同步）
'width 0.4s ease'                    progress bar 寬度
'width 0.4s, background 0.4s'        progress bar 帶顏色變化
'all 0.3s'                           agent 卡片狀態切換
'background 0.3s, border-color 0.3s' streaming 評分列
'border-color 0.3s'                  input focus
'color 0.3s'                         step label 顏色
```

#### 按鈕互動狀態

**主要 CTA（實心 Indigo）**
```jsx
<button
  style={{
    padding: '10px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 700,
    color: '#fff', background: disabled ? '#cbd5e1' : '#4f46e5', border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    boxShadow: disabled ? 'none' : '0 2px 8px rgba(79,70,229,0.3)',
    transition: 'all 0.2s',
  }}
>
```

**次要按鈕（outline Indigo）**
```jsx
<button
  style={{
    padding: '6px 12px', borderRadius: '7px', fontSize: '11px', fontWeight: 600,
    color: '#4f46e5', background: '#eef2ff', border: '1px solid #c7d2fe',
    cursor: 'pointer',
  }}
  onMouseEnter={e => e.currentTarget.style.background = '#e0e7ff'}
  onMouseLeave={e => e.currentTarget.style.background = '#eef2ff'}
>
```

**Loading 狀態（按鈕內）**
```jsx
{importing
  ? <><Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> 處理中...</>
  : <><Icon size={14} /> 操作文字</>
}
// cursor: importing ? 'wait' : 'pointer'
// background: 改成淺色版（如 '#a5b4fc'）
```

#### Input Focus

```jsx
<input
  onFocus={e => {
    e.target.style.borderColor = '#6366f1'
    e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)'
  }}
  onBlur={e => {
    e.target.style.borderColor = '#e2e8f0'
    e.target.style.boxShadow = 'none'
  }}
/>
// 標準 input style：height:34-36px, padding:'0 10px', borderRadius:'7-8px',
// border:'1.5px solid #e2e8f0', fontSize:'12px', outline:'none'
```

#### Row Hover（列表點擊列）

```jsx
<div
  onClick={() => setSelected(id)}
  style={{ background: isSelected ? '#eef2ff' : '#fff', cursor: 'pointer', transition: 'background 0.1s' }}
  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#f8fafc' }}
  onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = '#fff' }}
>
```

#### Status Badge 模式

```jsx
// Pending（灰）
{ fontSize: '9px', fontWeight: 700, color: '#94a3b8',
  background: '#f8fafc', border: '1px solid #e2e8f0',
  padding: '1px 6px', borderRadius: '99px' }

// Running（Agent 品牌色）— 用 agent.color / agent.bg / agent.border
{ color: agent.color, background: agent.bg, border: `1px solid ${agent.border}` }

// Done（綠）
{ color: '#059669', background: '#ecfdf5', border: '1px solid #6ee7b7' }

// Modified（琥珀）
{ color: '#d97706', background: '#fffbeb', border: '1px solid #fde68a' }
```

#### Empty State

```jsx
<div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
  此區間無資料
</div>
```

#### Popover（示意用設定面板）

```jsx
<div style={{
  position: 'absolute', top: 'calc(100% + 4px)', right: 0, zIndex: 50,
  background: '#fff', borderRadius: '10px',
  border: '1px solid #e2e8f0',
  boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
  padding: '12px 14px', width: '240px',
}}>
  {/* 標題列 + X 關閉按鈕 */}
  {/* 選項列表 */}
  {/* 底部灰色提示：此功能示意頁面尚未實作 */}
</div>
// 父容器需要 position: 'relative'
```

#### Card 結構（標準卡片）

```jsx
<div style={{
  background: '#fff', borderRadius: '14px',
  border: '1px solid #e2e8f0',
  padding: '20px 24px',
  boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
}}>
  {/* Section 標題：10px/w800/uppercase/letterSpacing:0.1em/#94a3b8 */}
  {/* 分隔線：borderBottom: '1px solid #f1f5f9' */}
  {/* 內容 */}
</div>
```

#### fadeSlideIn 動畫（串流卡片進場）

```jsx
<style>{`
  @keyframes spin { to { transform: rotate(360deg) } }
  @keyframes fadeSlideIn {
    from { opacity: 0; transform: translateY(8px) }
    to   { opacity: 1; transform: translateY(0) }
  }
`}</style>
// 使用：animation: 'fadeSlideIn 0.3s ease'
```

---

## 檔案結構

```
src/
├── App.jsx                   路由（screen state + handler 集中在此）
├── data/mockData.js          SCORE_KEYS, SCORE_TARGET, BATCH_CASES, RAG_KNOWLEDGE_BASE
└── components/
    ├── ScheduleScreen.jsx    日期篩選 + 批次預覽 + 兩個 CTA 按鈕
    ├── ProcessingScreen.jsx  串流批次分析 + SummaryReport + CTA
    ├── ModelValidationScreen.jsx   單筆 3-Agent 驗證（含 ConfigPopover）
    ├── ExpertReviewScreen.jsx      三欄審查 + Batch Approve + Success 畫面
    ├── CaseDetailModal.jsx         可重用 modal（ProcessingScreen + ModelValidation 共用）
    └── CommitteeScreen.jsx         舊版（已從路由移除，保留備用）
```

**App.jsx Screen State**
```
'schedule' → 'processing' → 'expert-review' → (success inline)
'schedule' → 'validation'
```

---

## 複用這套模式時的調整點

| 要換的地方 | 說明 |
|---|---|
| `SCORE_KEYS` | 換成你的評分維度 |
| `SCORE_TARGET` | 換及格線（目前 4/5） |
| `BATCH_CASES` | 換成你的資料結構 |
| `AGENTS` 定義 | 換 Agent 名稱、分工、顏色 |
| `generateNote()` | 換成你的「原始資料」格式 |
| CTA 文字 | 「送出至外部系統」換成你的目標系統名 |
| 顏色主題 | Indigo 是 AI 系統色，可換成品牌色 |

---

## 關鍵設計決策（避免下次重踩）

1. **為什麼用 0–5 而不是 0–100**：對應醫院院內分級制度，整數直覺、可調整。進度條記得用 `score/5*100%`，不是 `score%`。

2. **Streaming 用 setTimeout 鏈，不用 async/await**：方便隨時 clear 所有 timeout，useRef 存 ID 陣列是關鍵，unmount 時一定要 clear。

3. **Expert Review 送出在 ExpertReviewScreen 內部處理 success state**：不需要另一個 screen，直接 `setSubmitted(true)` 顯示成功畫面，減少 App.jsx 複雜度。

4. **mockData 的 reasoning 欄位**：每個維度都要有一句推理說明，讓專家知道 AI 為什麼給這個分數，才能有效判斷是否調整。

5. **ConfigPopover 示意**：右側 sidebar 的設定按鈕不做實際功能，用 `activePopover` state 開關 popover，底部標注「此功能示意尚未實作」，讓 demo 看起來完整但不誤導。
