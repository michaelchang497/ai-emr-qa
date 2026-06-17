import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Stethoscope, Calendar, CheckCircle, Loader, Database, BarChart2, Zap, RotateCcw, Bot, Settings, X } from 'lucide-react'
import { BATCH_CASES, SCORE_KEYS, SCORE_TARGET, RAG_KNOWLEDGE_BASE } from '../data/mockData'
import CaseDetailModal from './CaseDetailModal'

function getLastWeekRange() {
  const now = new Date()
  const end = now.toISOString().slice(0, 10)
  const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  return { start, end }
}

function scoreColor(s) { return s >= 4 ? '#059669' : s >= 3 ? '#d97706' : '#dc2626' }
function scoreBg(s)    { return s >= 4 ? '#ecfdf5' : s >= 3 ? '#fffbeb' : '#fef2f2' }
function scoreBorder(s){ return s >= 4 ? '#6ee7b7' : s >= 3 ? '#fde68a' : '#fecaca' }

const INPUT = {
  height: '34px', padding: '0 10px', borderRadius: '7px',
  border: '1.5px solid #e2e8f0', fontSize: '12px', color: '#334155',
  background: '#fff', outline: 'none', fontFamily: 'inherit',
}

// Agent definitions
const AGENTS = [
  {
    id: 'agent1', num: 1, name: '格式檢查 Agent',
    model: 'claude-haiku-4-5', modelLabel: 'Haiku 4.5',
    desc: 'SOAP 結構 · POMR · 格式驗證',
    color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe', dot: '#a78bfa',
  },
  {
    id: 'agent2', num: 2, name: '病歷分流 Agent',
    model: 'claude-haiku-4-5', modelLabel: 'Haiku 4.5',
    desc: '短期 / 長期 / 手術 / 共病 分類',
    color: '#b45309', bg: '#fffbeb', border: '#fde68a', dot: '#f59e0b',
  },
  {
    id: 'agent3', num: 3, name: '品質分析 Agent',
    model: 'claude-sonnet-4-6', modelLabel: 'Sonnet 4.6',
    desc: '六維度評分 + 推論 + 改善建議',
    color: '#4f46e5', bg: '#eef2ff', border: '#c7d2fe', dot: '#818cf8',
  },
]

const CASE_CATEGORIES = {
  'PN-20260603-001': { type: '短期住院', days: '≤ 14 天', reason: 'STEMI post-PCI POD#6，血行動力學穩定' },
  'PN-20260604-002': { type: '短期住院', days: '≤ 3 天',  reason: 'UA，Troponin 陰性，低風險出院' },
  'PN-20260605-003': { type: '共病病例', days: '≤ 14 天', reason: 'ADHF + AF + CKD 三重共病，需多科整合' },
  'PN-20260605-004': { type: '短期住院', days: '≤ 7 天',  reason: 'Takotsubo，EF 恢復中，等待複查 Echo' },
  'PN-20260606-005': { type: '短期住院', days: '≤ 5 天',  reason: '新發 AF，待 TSH/Echo 結果' },
  'PN-20260607-006': { type: '短期住院', days: '≤ 14 天', reason: 'STEMI POD#4，等待出院評估' },
  'PN-20260608-007': { type: '共病病例', days: '≤ 14 天', reason: 'CHF + AF + CKD，多系統失代償' },
  'PN-20260609-008': { type: '短期住院', days: '≤ 5 天',  reason: 'ACS resolving，穩定出院準備' },
  'PN-20260609-009': { type: '共病病例', days: '≤ 7 天',  reason: '高血壓心臟病 + 多項共病' },
  'PN-20260610-010': { type: '短期住院', days: '≤ 14 天', reason: 'STEMI POD#6，心臟復健計劃中' },
}

const TYPE_COLOR = {
  '短期住院': { color: '#0891b2', bg: '#ecfeff', border: '#a5f3fc' },
  '長期住院': { color: '#7c3aed', bg: '#f5f3ff', border: '#ddd6fe' },
  '手術病例': { color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
  '共病病例': { color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
}

// ── Config popover ───────────────────────────────────────────────────────
const POPOVER_CFG = {
  agents: {
    title: 'Agent 設定',
    items: [
      { icon: '🤖', label: '模型選擇', desc: '每隻 Agent 獨立指定 Claude 模型版本' },
      { icon: '📝', label: 'Prompt 範本', desc: '編輯各 Agent 的 System Prompt 與指令' },
      { icon: '🔗', label: '執行順序', desc: '調整 Pipeline 串接順序與條件分支' },
    ],
  },
  scoring: {
    title: '評分框架設定',
    items: [
      { icon: '⚖️', label: '維度權重', desc: '設定六項評分維度的比重配置' },
      { icon: '🎯', label: '及格線閾值', desc: '調整各維度與總分的及格標準' },
      { icon: '📋', label: '分級版本管理', desc: '切換院內分級版本或匯入新版本' },
    ],
  },
  rag: {
    title: 'RAG 知識庫設定',
    items: [
      { icon: '📚', label: '文件管理', desc: '新增、更新或停用知識庫文件' },
      { icon: '🔍', label: '檢索參數', desc: '設定 Top-K、相關性閾值與向量模型' },
      { icon: '🔄', label: '索引重建', desc: '觸發全量或增量索引更新作業' },
    ],
  },
}

function ConfigPopover({ id, onClose }) {
  const cfg = POPOVER_CFG[id]
  return (
    <div style={{
      position: 'absolute', top: 'calc(100% + 4px)', right: 0, zIndex: 50,
      background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0',
      boxShadow: '0 8px 24px rgba(0,0,0,0.12)', padding: '12px 14px', width: '240px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <span style={{ fontSize: '11px', fontWeight: 800, color: '#1e293b' }}>{cfg.title}</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', padding: '2px' }}>
          <X size={12} />
        </button>
      </div>
      {cfg.items.map(item => (
        <div key={item.label} style={{ display: 'flex', gap: '8px', padding: '7px 0', borderBottom: '1px solid #f8fafc', alignItems: 'flex-start' }}>
          <span style={{ fontSize: '13px', flexShrink: 0 }}>{item.icon}</span>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#334155' }}>{item.label}</div>
            <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '1px' }}>{item.desc}</div>
          </div>
        </div>
      ))}
      <div style={{ marginTop: '8px', padding: '6px 8px', background: '#f8fafc', borderRadius: '6px', fontSize: '10px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
        <Settings size={9} /> 此功能示意頁面尚未實作
      </div>
    </div>
  )
}

function SettingsBtn({ id, activePopover, setActivePopover }) {
  const isOpen = activePopover === id
  return (
    <button
      onClick={() => setActivePopover(isOpen ? null : id)}
      style={{
        display: 'flex', alignItems: 'center', gap: '4px',
        fontSize: '10px', fontWeight: 600,
        color: isOpen ? '#4f46e5' : '#94a3b8',
        background: isOpen ? '#eef2ff' : 'transparent',
        border: `1px solid ${isOpen ? '#c7d2fe' : '#e2e8f0'}`,
        borderRadius: '6px', padding: '3px 8px', cursor: 'pointer',
        transition: 'all 0.15s', flexShrink: 0,
      }}
    >
      <Settings size={10} /> 設定
    </button>
  )
}

// ── Right sidebar ────────────────────────────────────────────────────────
function ModelDashboard({ agentStatus, phase, elapsed, tokens, inferenceSteps }) {
  const [activePopover, setActivePopover] = useState(null)

  const STATUS_CFG = {
    pending: { label: '待機',   color: '#94a3b8', bg: '#f8fafc', border: '#e2e8f0' },
    running: { label: '執行中', color: '#fff',    bg: null,       border: null, pulse: true },
    done:    { label: '完成',   color: '#059669', bg: '#ecfdf5', border: '#6ee7b7' },
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

      {/* Multi-Agent 架構 */}
      <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '16px 18px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <p style={{ fontSize: '10px', fontWeight: 800, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0, display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Bot size={11} /> Multi-Agent 架構
          </p>
          <SettingsBtn id="agents" activePopover={activePopover} setActivePopover={setActivePopover} />
          {activePopover === 'agents' && <ConfigPopover id="agents" onClose={() => setActivePopover(null)} />}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {AGENTS.map(agent => {
            const st = agentStatus[agent.id]
            const sc = STATUS_CFG[st]
            const isRunning = st === 'running'
            return (
              <div key={agent.id} style={{
                borderRadius: '10px', border: `1.5px solid ${isRunning ? agent.border : st === 'done' ? '#6ee7b7' : '#f1f5f9'}`,
                padding: '10px 12px',
                background: isRunning ? agent.bg : st === 'done' ? '#f8fffe' : '#fafafa',
                transition: 'all 0.3s',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <div style={{
                    width: '20px', height: '20px', borderRadius: '6px',
                    background: isRunning ? agent.color : st === 'done' ? '#059669' : '#e2e8f0',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    transition: 'background 0.3s',
                  }}>
                    {isRunning
                      ? <Loader size={10} color="white" style={{ animation: 'spin 1s linear infinite' }} />
                      : st === 'done'
                      ? <CheckCircle size={11} color="white" />
                      : <span style={{ fontSize: '9px', fontWeight: 800, color: '#94a3b8' }}>{agent.num}</span>
                    }
                  </div>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: isRunning ? agent.color : st === 'done' ? '#059669' : '#94a3b8' }}>
                    {agent.name}
                  </span>
                  <span style={{
                    marginLeft: 'auto', fontSize: '9px', fontWeight: 700,
                    color: isRunning ? agent.color : sc.color,
                    background: isRunning ? agent.bg : sc.bg,
                    border: `1px solid ${isRunning ? agent.border : sc.border || '#e2e8f0'}`,
                    padding: '1px 6px', borderRadius: '99px',
                  }}>{sc.label}</span>
                </div>
                <div style={{ fontSize: '10px', color: '#64748b', marginBottom: '3px' }}>{agent.desc}</div>
                <div style={{ fontSize: '9px', color: '#94a3b8', fontFamily: 'monospace' }}>{agent.model}</div>
              </div>
            )
          })}
        </div>
        <div style={{ marginTop: '10px', padding: '8px 10px', background: '#f8fafc', borderRadius: '7px', fontSize: '10px', color: '#94a3b8' }}>
          <span style={{ fontWeight: 600, color: '#64748b' }}>編排模式：</span>Sequential Pipeline（A1 → A2 → A3）
        </div>
      </div>

      {/* 評分框架 */}
      <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '16px 18px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0, display: 'flex', alignItems: 'center', gap: '5px' }}>
            <BarChart2 size={11} /> 評分框架版本
          </p>
          <SettingsBtn id="scoring" activePopover={activePopover} setActivePopover={setActivePopover} />
          {activePopover === 'scoring' && <ConfigPopover id="scoring" onClose={() => setActivePopover(null)} />}
        </div>
        {[
          { label: '分級版本', value: '院內分級 v2.1' },
          { label: '評分制度', value: '六維度 0–5 分制' },
          { label: '及格線',   value: `≥ ${SCORE_TARGET} / 5 分` },
          { label: '更新日期', value: '2026-06-16' },
        ].map(r => (
          <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #f8fafc' }}>
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{r.label}</span>
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#334155' }}>{r.value}</span>
          </div>
        ))}
        <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
          {SCORE_KEYS.map((k, i) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '1px 0' }}>
              <span style={{ fontSize: '9px', fontWeight: 700, color: '#4f46e5', background: '#eef2ff', padding: '1px 5px', borderRadius: '3px', flexShrink: 0 }}>{i + 1}</span>
              <span style={{ fontSize: '10px', color: '#475569' }}>{k}</span>
            </div>
          ))}
        </div>
      </div>

      {/* RAG 知識庫 */}
      <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '16px 18px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0, display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Database size={11} /> RAG 知識庫
          </p>
          <SettingsBtn id="rag" activePopover={activePopover} setActivePopover={setActivePopover} />
          {activePopover === 'rag' && <ConfigPopover id="rag" onClose={() => setActivePopover(null)} />}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {RAG_KNOWLEDGE_BASE.map(kb => (
            <div key={kb.name} style={{ display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
              <CheckCircle size={11} color="#059669" style={{ flexShrink: 0, marginTop: '1px' }} />
              <div>
                <div style={{ fontSize: '10px', fontWeight: 600, color: '#334155' }}>{kb.name}</div>
                <div style={{ fontSize: '9px', color: '#94a3b8' }}>{kb.type} · {kb.items} 筆</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 即時統計 */}
      {(phase === 'running' || phase === 'done') && (
        <div style={{ background: '#1e293b', borderRadius: '14px', padding: '16px 18px' }}>
          <p style={{ fontSize: '10px', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 10px' }}>即時執行統計</p>
          {[
            { label: '已耗時',      value: `${elapsed}s` },
            { label: '耗用 Tokens', value: Number(tokens).toLocaleString() },
            { label: '推論步驟',    value: `${inferenceSteps} / 18` },
          ].map(r => (
            <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #334155' }}>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>{r.label}</span>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#f0f9ff', fontFamily: 'monospace' }}>{r.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Streaming timeline ────────────────────────────────────────────────────
function AgentBadge({ agent, mini }) {
  return (
    <span style={{
      fontSize: mini ? '9px' : '10px', fontWeight: 700,
      color: agent.color, background: agent.bg, border: `1px solid ${agent.border}`,
      padding: mini ? '1px 6px' : '2px 8px', borderRadius: '99px',
      display: 'inline-flex', alignItems: 'center', gap: '3px', flexShrink: 0,
    }}>
      <Bot size={mini ? 9 : 10} /> Agent {agent.num}
    </span>
  )
}

function LogBlock({ items }) {
  if (!items.length) return null
  return (
    <div style={{ padding: '8px 12px', background: '#f8fafc', borderRadius: '7px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '8px' }}>
      {items.map((item, i) => (
        <span key={i} style={{ fontSize: '11px', color: item.ok ? '#059669' : '#64748b', lineHeight: 1.6 }}>{item.text}</span>
      ))}
    </div>
  )
}

function StreamingPanel({ caseData, stepStatus, agentStatus, agent1Logs, agent2Logs, caseCategory, ragLogs, currentDim, scoredDims, phase, onViewDetail, onReset }) {
  const STEPS = [
    { id: 'load',   agent: null, label: '病歷載入',            sub: `${caseData.chartNo} · Progress Note`, color: '#334155' },
    { id: 'agent1', agent: AGENTS[0], label: 'Agent 1 — 格式檢查', sub: 'SOAP · POMR · 基本格式驗證',        color: AGENTS[0].color },
    { id: 'agent2', agent: AGENTS[1], label: 'Agent 2 — 病歷分流', sub: '短期 / 長期 / 手術 / 共病 分類',   color: AGENTS[1].color },
    { id: 'agent3', agent: AGENTS[2], label: 'Agent 3 — 品質分析', sub: 'RAG 知識庫 + 六維度評分推論',      color: AGENTS[2].color },
    { id: 'output', agent: null, label: '報告輸出',            sub: '整合結果 · 寫入審查記錄',             color: '#334155' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

      {/* Case banner */}
      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#eef2ff', border: '1px solid #c7d2fe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ fontFamily: 'monospace', fontSize: '10px', fontWeight: 800, color: '#4f46e5' }}>QA</span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: 700, color: '#4f46e5' }}>{caseData.chartNo}</span>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#1e293b' }}>{caseData.name}</span>
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{caseData.age}歲{caseData.gender} · {caseData.noteDate}</span>
          </div>
          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{caseData.diagnosis}</div>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
          {phase === 'running' && (
            <span style={{ fontSize: '11px', color: '#6366f1', background: '#eef2ff', border: '1px solid #c7d2fe', padding: '3px 10px', borderRadius: '99px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Loader size={10} style={{ animation: 'spin 1s linear infinite' }} /> 驗證進行中
            </span>
          )}
          {phase === 'done' && (
            <>
              <button onClick={onViewDetail} style={{ padding: '5px 14px', borderRadius: '7px', fontSize: '11px', fontWeight: 600, color: '#4f46e5', background: '#eef2ff', border: '1px solid #c7d2fe', cursor: 'pointer' }}>查看完整報告</button>
              <button onClick={onReset} style={{ padding: '5px 10px', borderRadius: '7px', fontSize: '11px', color: '#64748b', background: '#f1f5f9', border: '1px solid #e2e8f0', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <RotateCcw size={11} /> 重新選擇
              </button>
              <span style={{ fontSize: '11px', color: '#059669', background: '#ecfdf5', border: '1px solid #6ee7b7', padding: '3px 10px', borderRadius: '99px', fontWeight: 600 }}>驗證完成</span>
            </>
          )}
        </div>
      </div>

      {/* Steps */}
      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '20px 24px' }}>
        {STEPS.map((step, idx) => {
          const status = stepStatus[step.id]
          const isLast = idx === STEPS.length - 1
          const lineColor = status === 'done' ? '#a7f3d0' : '#f1f5f9'
          const circleBg   = status === 'running' ? (step.agent?.bg ?? '#eef2ff') : status === 'done' ? '#ecfdf5' : '#f8fafc'
          const circleBdr  = status === 'running' ? (step.agent?.border ?? '#c7d2fe') : status === 'done' ? '#6ee7b7' : '#e2e8f0'
          const labelColor = status === 'running' ? (step.agent?.color ?? '#4f46e5') : status === 'done' ? '#334155' : '#94a3b8'

          return (
            <div key={step.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: isLast ? 0 : '4px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, width: '32px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: circleBg, border: `2px solid ${circleBdr}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s' }}>
                  {status === 'running'
                    ? <Loader size={13} color={step.agent?.color ?? '#6366f1'} style={{ animation: 'spin 1s linear infinite' }} />
                    : status === 'done'
                    ? <CheckCircle size={13} color="#059669" />
                    : <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8' }}>{idx + 1}</span>
                  }
                </div>
                {!isLast && <div style={{ width: '2px', background: lineColor, flexGrow: 1, minHeight: '16px', margin: '4px 0', transition: 'background 0.4s' }} />}
              </div>

              <div style={{ flex: 1, paddingBottom: isLast ? 0 : '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: '32px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: labelColor, transition: 'color 0.3s' }}>{step.label}</span>
                  {step.agent && (status === 'running' || status === 'done') && (
                    <AgentBadge agent={step.agent} mini />
                  )}
                  {status === 'pending' && <span style={{ fontSize: '10px', color: '#cbd5e1' }}>待處理</span>}
                </div>
                <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '-2px', marginBottom: '6px' }}>{step.sub}</div>

                {/* Step 1: load */}
                {step.id === 'load' && status === 'done' && (
                  <div style={{ padding: '8px 12px', background: '#f8fafc', borderRadius: '7px', border: '1px solid #e2e8f0', fontSize: '11px', color: '#64748b', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                    <span>✓ Note 長度：420 tokens</span>
                    <span>✓ 病歷日期：{caseData.noteDate}</span>
                    <span>✓ 主治醫師：{caseData.physician}</span>
                  </div>
                )}

                {/* Agent 1: format check */}
                {step.id === 'agent1' && (status === 'running' || status === 'done') && (
                  <LogBlock items={agent1Logs} />
                )}

                {/* Agent 2: triage */}
                {step.id === 'agent2' && (status === 'running' || status === 'done') && (
                  <div style={{ marginTop: '8px' }}>
                    <LogBlock items={agent2Logs} />
                    {caseCategory && (
                      <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', background: TypeBg(caseCategory.type), border: `1px solid ${TypeBorder(caseCategory.type)}`, borderRadius: '8px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 800, color: TypeColor(caseCategory.type) }}>分類結果</span>
                        <span style={{ fontSize: '13px', fontWeight: 800, color: TypeColor(caseCategory.type) }}>{caseCategory.type}</span>
                        <span style={{ fontSize: '10px', color: '#64748b' }}>預估住院 {caseCategory.days}</span>
                        <span style={{ fontSize: '10px', color: '#94a3b8', marginLeft: 'auto' }}>{caseCategory.reason}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Agent 3: RAG + dims */}
                {step.id === 'agent3' && (status === 'running' || status === 'done') && (
                  <div style={{ marginTop: '8px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {ragLogs.length > 0 && <LogBlock items={ragLogs} />}
                    {(Object.keys(scoredDims).length > 0 || currentDim) && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        {SCORE_KEYS.map(key => {
                          const isScored  = scoredDims[key]
                          const isCurrent = currentDim === key
                          const score = caseData.scores[key]
                          return (
                            <div key={key} style={{
                              display: 'flex', alignItems: 'center', gap: '8px',
                              padding: '7px 12px', borderRadius: '7px',
                              background: isScored ? '#f8fafc' : isCurrent ? '#eef2ff' : '#fafafa',
                              border: `1px solid ${isScored ? '#e2e8f0' : isCurrent ? '#c7d2fe' : '#f1f5f9'}`,
                              transition: 'background 0.3s, border-color 0.3s',
                            }}>
                              {isCurrent  && <Loader size={11} color="#6366f1" style={{ animation: 'spin 1s linear infinite', flexShrink: 0 }} />}
                              {isScored   && <CheckCircle size={11} color="#059669" style={{ flexShrink: 0 }} />}
                              {!isCurrent && !isScored && <div style={{ width: '11px', height: '11px', borderRadius: '50%', border: '2px solid #e2e8f0', flexShrink: 0 }} />}
                              <span style={{ fontSize: '11px', flex: 1, color: isScored ? '#334155' : isCurrent ? '#4f46e5' : '#94a3b8' }}>{key}</span>
                              {isScored && (
                                <span style={{ fontSize: '12px', fontWeight: 800, color: scoreColor(score), background: scoreBg(score), border: `1px solid ${scoreBorder(score)}`, padding: '1px 8px', borderRadius: '99px' }}>
                                  {score} / 5
                                </span>
                              )}
                              {isCurrent && <span style={{ fontSize: '10px', color: '#6366f1' }}>推論中...</span>}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Output */}
                {step.id === 'output' && status === 'done' && (
                  <div style={{ padding: '8px 12px', background: '#ecfdf5', borderRadius: '7px', border: '1px solid #6ee7b7', fontSize: '11px', color: '#059669', fontWeight: 600 }}>
                    ✓ 驗證報告已生成 · 總評分：{caseData.overallScore.toFixed(1)} / 5 ·
                    {caseData.overallScore >= SCORE_TARGET ? ' 通過院內標準' : ' 低於院內及格線，需改善'}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function TypeColor(t)  { return TYPE_COLOR[t]?.color  ?? '#64748b' }
function TypeBg(t)     { return TYPE_COLOR[t]?.bg     ?? '#f8fafc' }
function TypeBorder(t) { return TYPE_COLOR[t]?.border ?? '#e2e8f0' }

// ── Main ──────────────────────────────────────────────────────────────────
const INIT_STEPS   = { load: 'pending', agent1: 'pending', agent2: 'pending', agent3: 'pending', output: 'pending' }
const INIT_AGENTS  = { agent1: 'pending', agent2: 'pending', agent3: 'pending' }

export default function ModelValidationScreen({ onBack }) {
  const def = getLastWeekRange()
  const [startDate, setStartDate] = useState(def.start)
  const [endDate,   setEndDate]   = useState(def.end)
  const [selected,  setSelected]  = useState(null)

  const [phase,      setPhase]      = useState('select')
  const [stepStatus, setStepStatus] = useState(INIT_STEPS)
  const [agentStatus, setAgentStatus] = useState(INIT_AGENTS)
  const [agent1Logs, setAgent1Logs] = useState([])
  const [agent2Logs, setAgent2Logs] = useState([])
  const [caseCategory, setCaseCategory] = useState(null)
  const [ragLogs,    setRagLogs]    = useState([])
  const [currentDim, setCurrentDim] = useState(null)
  const [scoredDims, setScoredDims] = useState({})
  const [detailOpen, setDetailOpen] = useState(false)

  const [elapsed,        setElapsed]        = useState('0.0')
  const [tokens,         setTokens]         = useState(0)
  const [inferenceSteps, setInferenceSteps] = useState(0)

  const timerRef    = useRef(null)
  const startRef    = useRef(null)
  const timeoutsRef = useRef([])

  const filtered = BATCH_CASES.filter(c => c.noteDate >= startDate && c.noteDate <= endDate)

  function schedule(fn, ms) {
    const id = setTimeout(fn, ms)
    timeoutsRef.current.push(id)
  }
  function ss(key, val) { setStepStatus(p => ({ ...p, [key]: val })) }
  function as(key, val) { setAgentStatus(p => ({ ...p, [key]: val })) }

  function resetStreaming() {
    timeoutsRef.current.forEach(clearTimeout)
    clearInterval(timerRef.current)
    setPhase('select'); setStepStatus(INIT_STEPS); setAgentStatus(INIT_AGENTS)
    setAgent1Logs([]); setAgent2Logs([]); setCaseCategory(null)
    setRagLogs([]); setCurrentDim(null); setScoredDims({})
    setElapsed('0.0'); setTokens(0); setInferenceSteps(0); setSelected(null)
  }

  function startValidation() {
    if (!selected) return
    const caseData = BATCH_CASES.find(c => c.id === selected)
    const cat = CASE_CATEGORIES[selected]
    timeoutsRef.current = []
    startRef.current = Date.now()
    timerRef.current = setInterval(() => setElapsed(((Date.now() - startRef.current) / 1000).toFixed(1)), 100)

    setPhase('running'); setStepStatus(INIT_STEPS); setAgentStatus(INIT_AGENTS)
    setAgent1Logs([]); setAgent2Logs([]); setCaseCategory(null)
    setRagLogs([]); setCurrentDim(null); setScoredDims({})
    setTokens(0); setInferenceSteps(0)

    // ── Step 0: 病歷載入 ──────────────────────────────────
    schedule(() => { ss('load', 'running'); setTokens(120); setInferenceSteps(1) }, 50)
    schedule(() => { ss('load', 'done'); setTokens(380); setInferenceSteps(2) }, 450)

    // ── Agent 1: 格式檢查 ────────────────────────────────
    schedule(() => { ss('agent1', 'running'); as('agent1', 'running'); setTokens(480); setInferenceSteps(3)
      setAgent1Logs([{ text: 'SOAP 格式結構分析...', ok: false }]) }, 700)
    schedule(() => setAgent1Logs(p => [...p, { text: '→ S/O/A/P 四段均存在，結構完整', ok: true }]), 1050)
    schedule(() => setAgent1Logs(p => [...p, { text: 'POMR 問題列表驗證...', ok: false }]), 1200)
    schedule(() => { setAgent1Logs(p => [...p, { text: '→ 問題列表格式合規，條目可識別', ok: true }])
      setTokens(620); setInferenceSteps(4) }, 1550)
    schedule(() => setAgent1Logs(p => [...p, { text: '基本格式完整性驗證...', ok: false }]), 1700)
    schedule(() => { setAgent1Logs(p => [...p, { text: '→ 格式驗證通過，移交 Agent 2', ok: true }])
      ss('agent1', 'done'); as('agent1', 'done'); setTokens(750); setInferenceSteps(5) }, 2050)

    // ── Agent 2: 病歷分流 ────────────────────────────────
    schedule(() => { ss('agent2', 'running'); as('agent2', 'running'); setTokens(820); setInferenceSteps(6)
      setAgent2Logs([{ text: '分析住院天數與病程記錄...', ok: false }]) }, 2300)
    schedule(() => { setAgent2Logs(p => [...p, { text: `→ 病程推估符合入院診斷，住院天數 ${cat.days}`, ok: true }])
      setTokens(940); setInferenceSteps(7) }, 2700)
    schedule(() => setAgent2Logs(p => [...p, { text: '評估病情複雜度與共病狀態...', ok: false }]), 2900)
    schedule(() => { setAgent2Logs(p => [...p, { text: '→ 共病評估完成，分類模型推論中...', ok: true }])
      setTokens(1050); setInferenceSteps(8) }, 3250)
    schedule(() => { setCaseCategory(cat); ss('agent2', 'done'); as('agent2', 'done')
      setTokens(1150); setInferenceSteps(9) }, 3550)

    // ── Agent 3: 品質分析 — RAG ──────────────────────────
    schedule(() => { ss('agent3', 'running'); as('agent3', 'running'); setTokens(1250); setInferenceSteps(10)
      setRagLogs([{ text: '搜尋「心臟內科 Progress Note 評分標準」...', ok: false }]) }, 3800)
    schedule(() => { setRagLogs(p => [...p, { text: '→ 找到 6 段評分標準文件，相關性 0.92', ok: true }]); setTokens(1380) }, 4150)
    schedule(() => { setRagLogs(p => [...p, { text: '搜尋「ACC/AHA 心衰竭照護指引 2023」...', ok: false }]) }, 4350)
    schedule(() => { setRagLogs(p => [...p, { text: '→ 找到 4 段指引相關段落，相關性 0.85', ok: true }]); setTokens(1520); setInferenceSteps(11) }, 4700)
    schedule(() => { setRagLogs(p => [...p, { text: '✓ 共 10 段文件已注入 Prompt，進行六維度評分', ok: true }]); setTokens(1650) }, 4950)

    // ── Agent 3: 六維度逐一 ───────────────────────────────
    const DIM_BASE = 5150
    const DIM_STEP = 500
    schedule(() => { setCurrentDim(SCORE_KEYS[0]); setInferenceSteps(12) }, DIM_BASE)
    SCORE_KEYS.forEach((key, i) => {
      schedule(() => {
        setScoredDims(p => ({ ...p, [key]: true }))
        setTokens(1650 + (i + 1) * 100)
        setInferenceSteps(12 + i + 1)
        if (i < SCORE_KEYS.length - 1) setCurrentDim(SCORE_KEYS[i + 1])
        else { setCurrentDim(null); ss('agent3', 'done'); as('agent3', 'done') }
      }, DIM_BASE + (i + 1) * DIM_STEP)
    })

    // ── 結果輸出 ──────────────────────────────────────────
    const OUT = DIM_BASE + SCORE_KEYS.length * DIM_STEP + 300
    schedule(() => { ss('output', 'running'); setInferenceSteps(17) }, OUT)
    schedule(() => { ss('output', 'done'); setTokens(2300); setInferenceSteps(18)
      clearInterval(timerRef.current); setPhase('done') }, OUT + 600)
  }

  useEffect(() => () => { timeoutsRef.current.forEach(clearTimeout); clearInterval(timerRef.current) }, [])

  const caseData = selected ? BATCH_CASES.find(c => c.id === selected) : null

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', display: 'flex', flexDirection: 'column' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>

      {/* Header */}
      <header style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0 32px', height: '60px', display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Stethoscope size={15} color="white" />
          </div>
          <span style={{ fontWeight: 700, fontSize: '15px', color: '#1e293b' }}>AI 病歷品質審查系統</span>
        </div>
        <div style={{ width: '1px', height: '20px', background: '#e2e8f0' }} />
        <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={14} /> 返回設定
        </button>
        <div style={{ width: '1px', height: '20px', background: '#e2e8f0' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Zap size={13} color="#4f46e5" />
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#4f46e5' }}>模型驗證測試</span>
          <span style={{ fontSize: '11px', color: '#94a3b8', background: '#f1f5f9', padding: '1px 7px', borderRadius: '5px' }}>Multi-Agent · 單筆驗證</span>
        </div>
      </header>

      {/* Two-column layout */}
      <main style={{ flex: 1, padding: '24px 32px', display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px', alignItems: 'start' }}>

        {/* Left */}
        {phase === 'select' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b', margin: 0 }}>選擇驗證病歷</h1>
              <p style={{ fontSize: '13px', color: '#94a3b8', margin: '4px 0 0' }}>選擇單筆病歷，啟動 3-Agent 驗證流程並觀察各 Agent 推論過程</p>
            </div>

            <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '18px 22px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 14px' }}>病歷篩選</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <Calendar size={13} color="#94a3b8" />
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={INPUT}
                  onFocus={e => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)' }}
                  onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none' }} />
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>～</span>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} style={INPUT}
                  onFocus={e => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)' }}
                  onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none' }} />
                <button onClick={() => { const r = getLastWeekRange(); setStartDate(r.start); setEndDate(r.end) }} style={{ height: '34px', padding: '0 12px', borderRadius: '7px', fontSize: '12px', fontWeight: 600, color: '#4f46e5', background: '#eef2ff', border: '1px solid #c7d2fe', cursor: 'pointer' }}>近一週</button>
                <span style={{ fontSize: '12px', color: '#94a3b8', marginLeft: 'auto' }}>共 <strong style={{ color: '#4f46e5' }}>{filtered.length}</strong> 筆</span>
              </div>
            </div>

            <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
              <div style={{ padding: '12px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>選擇驗證病歷</p>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>點擊選取單筆</span>
              </div>
              {filtered.length === 0 ? (
                <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>此區間無病歷資料</div>
              ) : (
                filtered.map(c => {
                  const isSel = selected === c.id
                  return (
                    <div key={c.id} onClick={() => setSelected(isSel ? null : c.id)} style={{ display: 'grid', gridTemplateColumns: '28px 1fr auto', padding: '12px 20px', gap: '12px', alignItems: 'center', borderBottom: '1px solid #f8fafc', background: isSel ? '#eef2ff' : '#fff', cursor: 'pointer', transition: 'background 0.15s' }}
                      onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = '#f8fafc' }}
                      onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = '#fff' }}>
                      <div style={{ width: '18px', height: '18px', borderRadius: '50%', border: `2px solid ${isSel ? '#4f46e5' : '#e2e8f0'}`, background: isSel ? '#4f46e5' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {isSel && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fff' }} />}
                      </div>
                      <div>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: isSel ? '#4f46e5' : '#1e293b', fontFamily: 'monospace' }}>{c.chartNo}</span>
                        <span style={{ fontSize: '12px', color: '#475569', marginLeft: '8px' }}>{c.name}</span>
                        <span style={{ fontSize: '11px', color: '#94a3b8', marginLeft: '6px' }}>{c.age}歲{c.gender} · {c.noteDate}</span>
                      </div>
                      <span style={{ fontSize: '10px', color: '#64748b', background: '#f1f5f9', padding: '2px 8px', borderRadius: '5px' }}>{c.diagnosis.split(' ')[0].slice(0, 10)}</span>
                    </div>
                  )
                })
              )}
            </div>

            <button onClick={startValidation} disabled={!selected} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '14px', borderRadius: '12px', fontSize: '14px', fontWeight: 700, color: selected ? '#fff' : '#94a3b8', background: selected ? '#4f46e5' : '#f1f5f9', border: 'none', cursor: selected ? 'pointer' : 'not-allowed', boxShadow: selected ? '0 2px 8px rgba(79,70,229,0.3)' : 'none', transition: 'all 0.2s' }}>
              <Zap size={15} />
              {selected ? `啟動 3-Agent 驗證 — ${BATCH_CASES.find(c => c.id === selected)?.name}` : '請先選擇一筆病歷'}
            </button>
          </div>
        ) : (
          <StreamingPanel
            caseData={caseData}
            stepStatus={stepStatus}
            agentStatus={agentStatus}
            agent1Logs={agent1Logs}
            agent2Logs={agent2Logs}
            caseCategory={caseCategory}
            ragLogs={ragLogs}
            currentDim={currentDim}
            scoredDims={scoredDims}
            phase={phase}
            onViewDetail={() => setDetailOpen(true)}
            onReset={resetStreaming}
          />
        )}

        {/* Right */}
        <ModelDashboard agentStatus={agentStatus} phase={phase} elapsed={elapsed} tokens={tokens} inferenceSteps={inferenceSteps} />
      </main>

      {detailOpen && caseData && <CaseDetailModal caseData={caseData} onClose={() => setDetailOpen(false)} />}
    </div>
  )
}
