import { useState } from 'react'
import { CheckCircle, ArrowLeft, ChevronDown, ChevronRight, Send, ClipboardList } from 'lucide-react'
import { SCORE_KEYS, SCORE_TARGET } from '../data/mockData'

const TEAL = '#0d9488'

function dimStyle(s) {
  if (s >= 4) return { color: '#059669', bar: '#059669' }
  if (s >= 3) return { color: '#d97706', bar: '#f59e0b' }
  return { color: '#dc2626', bar: '#ef4444' }
}

function overallStyle(s) {
  if (s >= 4) return { color: '#059669', bg: '#ecfdf5', border: '#6ee7b7' }
  if (s >= 3) return { color: '#d97706', bg: '#fffbeb', border: '#fde68a' }
  return { color: '#dc2626', bg: '#fef2f2', border: '#fecaca' }
}

const STATUS_CFG = {
  pending:  { label: '待審',   color: '#64748b', bg: '#f1f5f9', border: '#e2e8f0' },
  approved: { label: '已通過', color: '#059669', bg: '#ecfdf5', border: '#6ee7b7' },
  returned: { label: '已退件', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
}

function CaseRow({ caseData, status, comment, onStatus, onComment }) {
  const [expanded, setExpanded] = useState(false)
  const os = overallStyle(caseData.overallScore)
  const sc = STATUS_CFG[status]

  return (
    <div style={{
      background: '#fff',
      border: `1.5px solid ${status === 'approved' ? '#6ee7b7' : status === 'returned' ? '#fecaca' : '#e2e8f0'}`,
      borderRadius: '10px', overflow: 'hidden', transition: 'border-color 0.2s',
    }}>
      {/* Collapsed row */}
      <div
        onClick={() => setExpanded(e => !e)}
        style={{
          display: 'grid', gridTemplateColumns: '32px 1fr 160px 90px 130px',
          padding: '12px 16px', alignItems: 'center', gap: '12px',
          cursor: 'pointer', background: expanded ? '#f8fafc' : '#fff',
        }}
      >
        <div style={{ color: '#94a3b8', display: 'flex', justifyContent: 'center' }}>
          {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: 700, color: TEAL }}>{caseData.chartNo}</span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#1e293b' }}>{caseData.name}</span>
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{caseData.age}歲{caseData.gender} · {caseData.noteDate}</span>
          </div>
          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{caseData.diagnosis}</div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '10px', color: '#94a3b8' }}>AI 建議</span>
          <span style={{
            fontSize: '13px', fontWeight: 800, color: os.color,
            background: os.bg, border: `1px solid ${os.border}`,
            padding: '2px 8px', borderRadius: '99px'
          }}>{caseData.overallScore.toFixed(1)} / 5</span>
        </div>

        <span style={{
          fontSize: '11px', fontWeight: 700, color: sc.color,
          background: sc.bg, border: `1px solid ${sc.border}`,
          padding: '3px 10px', borderRadius: '99px', textAlign: 'center', whiteSpace: 'nowrap',
        }}>{sc.label}</span>

        <span style={{ fontSize: '10px', color: '#94a3b8', textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{caseData.physician}</span>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div style={{ padding: '16px 20px', borderTop: '1px solid #f1f5f9', background: '#fafafa' }}>

          {/* 6 dimensions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px 32px', marginBottom: '14px' }}>
            {SCORE_KEYS.map(key => {
              const score = caseData.scores[key]
              const ds = dimStyle(score)
              return (
                <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '10px', color: '#475569', width: '130px', flexShrink: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{key}</span>
                  <div style={{ flex: 1, height: '4px', borderRadius: '99px', background: '#e2e8f0' }}>
                    <div style={{ height: '100%', width: `${score / 5 * 100}%`, borderRadius: '99px', background: ds.bar }} />
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: ds.color, width: '32px', textAlign: 'right', flexShrink: 0 }}>{score} / 5</span>
                </div>
              )
            })}
          </div>

          {/* AI issues (condensed) */}
          {caseData.issues?.length > 0 && (
            <div style={{ marginBottom: '12px', padding: '8px 12px', background: '#fef9f9', border: '1px solid #fecaca', borderRadius: '7px' }}>
              <span style={{ fontSize: '10px', fontWeight: 700, color: '#dc2626' }}>AI 發現問題：</span>
              {caseData.issues.map((issue, i) => (
                <span key={i} style={{ fontSize: '10px', color: '#64748b' }}>{i > 0 ? '；' : ''}{issue}</span>
              ))}
            </div>
          )}

          {/* Committee comment */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', display: 'block', marginBottom: '4px' }}>
              委員備註 / 調整意見（選填）
            </label>
            <textarea
              value={comment}
              onChange={e => onComment(caseData.id, e.target.value)}
              onClick={e => e.stopPropagation()}
              placeholder="如有需要，請填寫委員意見或評分調整理由..."
              rows={2}
              style={{
                width: '100%', padding: '8px 10px', borderRadius: '6px',
                border: '1px solid #e2e8f0', fontSize: '12px', color: '#334155',
                fontFamily: 'inherit', resize: 'vertical', outline: 'none',
                boxSizing: 'border-box', background: '#fff',
              }}
              onFocus={e => { e.target.style.borderColor = TEAL; e.target.style.boxShadow = '0 0 0 2px rgba(13,148,136,0.1)' }}
              onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none' }}
            />
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button
              onClick={e => { e.stopPropagation(); onStatus(caseData.id, status === 'returned' ? 'pending' : 'returned') }}
              style={{
                padding: '7px 18px', borderRadius: '7px', fontSize: '12px', fontWeight: 600,
                color: status === 'returned' ? '#fff' : '#dc2626',
                background: status === 'returned' ? '#dc2626' : '#fef2f2',
                border: '1px solid #fecaca', cursor: 'pointer',
              }}
            >
              {status === 'returned' ? '已退件（取消）' : '退件'}
            </button>
            <button
              onClick={e => { e.stopPropagation(); onStatus(caseData.id, status === 'approved' ? 'pending' : 'approved') }}
              style={{
                padding: '7px 18px', borderRadius: '7px', fontSize: '12px', fontWeight: 600,
                color: status === 'approved' ? '#fff' : '#059669',
                background: status === 'approved' ? '#059669' : '#ecfdf5',
                border: '1px solid #6ee7b7', cursor: 'pointer',
              }}
            >
              {status === 'approved' ? '已通過（取消）' : '確認通過'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CommitteeScreen({ cases, importTime, onBack }) {
  const [statuses, setStatuses] = useState(() =>
    Object.fromEntries(cases.map(c => [c.id, 'pending']))
  )
  const [comments, setComments] = useState(() =>
    Object.fromEntries(cases.map(c => [c.id, '']))
  )
  const [submitted, setSubmitted] = useState(false)

  const pendingCount  = Object.values(statuses).filter(s => s === 'pending').length
  const approvedCount = Object.values(statuses).filter(s => s === 'approved').length
  const returnedCount = Object.values(statuses).filter(s => s === 'returned').length
  const allDone = pendingCount === 0

  if (submitted) {
    return (
      <div style={{ minHeight: '100vh', background: '#f0fdfa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '48px' }}>
          <div style={{
            width: '72px', height: '72px', borderRadius: '50%',
            background: '#ecfdf5', border: '2px solid #6ee7b7',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
          }}>
            <CheckCircle size={36} color="#059669" />
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 700, color: '#0f766e', margin: '0 0 8px' }}>審查結案送審完成</h2>
          <p style={{ fontSize: '13px', color: '#334155', margin: '0 0 4px' }}>
            共 {cases.length} 筆 · 通過 <strong style={{ color: '#059669' }}>{approvedCount}</strong> 筆 · 退件 <strong style={{ color: '#dc2626' }}>{returnedCount}</strong> 筆
          </p>
          <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 32px' }}>已提交至病歷品質管理委員會存檔</p>
          <button onClick={onBack} style={{
            padding: '10px 32px', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
            color: '#fff', background: TEAL, border: 'none', cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(13,148,136,0.3)',
          }}>返回首頁</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', flexDirection: 'column' }}>

      {/* Header — teal "legacy system" style */}
      <header style={{
        background: '#0f766e', padding: '0 32px', height: '60px',
        display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0,
        boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ClipboardList size={15} color="white" />
          </div>
          <span style={{ fontWeight: 700, fontSize: '15px', color: '#fff' }}>病歷品質評分委員審查系統</span>
          <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.55)', background: 'rgba(255,255,255,0.12)', padding: '2px 7px', borderRadius: '99px', marginLeft: '2px' }}>
            HIS v4.2.1
          </span>
        </div>
        <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.2)' }} />
        <button onClick={onBack} style={{
          display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px',
          color: 'rgba(255,255,255,0.8)', background: 'none', border: 'none', cursor: 'pointer',
        }}>
          <ArrowLeft size={14} /> 返回 AI 審查頁
        </button>
        <div style={{ marginLeft: 'auto' }}>
          <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.65)' }}>審查人員：病歷品質管理小組</span>
        </div>
      </header>

      {/* Import notice banner */}
      <div style={{
        background: '#ecfdf5', borderBottom: '1px solid #a7f3d0',
        padding: '9px 32px', display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0,
      }}>
        <CheckCircle size={13} color="#059669" />
        <span style={{ fontSize: '12px', color: '#059669', fontWeight: 600 }}>
          AI 審查結果已成功匯入 · {importTime} · 共 {cases.length} 筆待委員確認
        </span>
        <span style={{ fontSize: '11px', color: '#94a3b8', marginLeft: 'auto' }}>
          來源：AI 病歷品質審查系統 · 心臟內科 Progress Note
        </span>
      </div>

      {/* Progress stripe */}
      <div style={{ height: '3px', background: '#e2e8f0', flexShrink: 0 }}>
        <div style={{ height: '100%', width: `${(1 - pendingCount / cases.length) * 100}%`, background: TEAL, transition: 'width 0.4s ease' }} />
      </div>

      {/* Main */}
      <main style={{ flex: 1, padding: '20px 32px', display: 'flex', flexDirection: 'column', gap: '10px' }}>

        {/* Status bar + submit button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>委員確認進度</span>
          <div style={{ display: 'flex', gap: '6px' }}>
            {[
              { label: '待審',   count: pendingCount,  color: '#64748b', bg: '#f1f5f9', border: '#e2e8f0' },
              { label: '已通過', count: approvedCount, color: '#059669', bg: '#ecfdf5', border: '#6ee7b7' },
              { label: '已退件', count: returnedCount, color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
            ].map(s => (
              <span key={s.label} style={{
                fontSize: '11px', fontWeight: 600, color: s.color,
                background: s.bg, border: `1px solid ${s.border}`,
                padding: '3px 10px', borderRadius: '99px',
              }}>{s.label} {s.count}</span>
            ))}
          </div>

          <button
            disabled={!allDone}
            onClick={() => setSubmitted(true)}
            style={{
              marginLeft: 'auto',
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: 600,
              color: allDone ? '#fff' : '#94a3b8',
              background: allDone ? TEAL : '#f1f5f9',
              border: `1px solid ${allDone ? TEAL : '#e2e8f0'}`,
              cursor: allDone ? 'pointer' : 'not-allowed',
              boxShadow: allDone ? '0 2px 8px rgba(13,148,136,0.25)' : 'none',
              transition: 'all 0.2s',
            }}
          >
            <Send size={13} />
            {allDone ? '結案送審' : `結案送審（待審 ${pendingCount} 筆）`}
          </button>
        </div>

        {/* Case rows */}
        {cases.map(c => (
          <CaseRow
            key={c.id}
            caseData={c}
            status={statuses[c.id]}
            comment={comments[c.id]}
            onStatus={(id, val) => setStatuses(prev => ({ ...prev, [id]: val }))}
            onComment={(id, val) => setComments(prev => ({ ...prev, [id]: val }))}
          />
        ))}
      </main>
    </div>
  )
}
