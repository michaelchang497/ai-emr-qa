import { useState, useEffect } from 'react'
import { ArrowLeft, Stethoscope, CheckCircle, Loader, BarChart2, ChevronRight, FileBarChart, UserCheck } from 'lucide-react'
import { SCORE_KEYS, SCORE_TARGET } from '../data/mockData'
import CaseDetailModal from './CaseDetailModal'

function scoreStyle(s) {
  if (s == null) return { color: '#94a3b8', bg: '#f8fafc', bar: '#e2e8f0', border: '#e2e8f0' }
  if (s >= 4) return { color: '#059669', bg: '#ecfdf5', bar: '#059669', border: '#6ee7b7' }
  if (s >= 3) return { color: '#d97706', bg: '#fffbeb', bar: '#f59e0b', border: '#fde68a' }
  return              { color: '#dc2626', bg: '#fef2f2', bar: '#ef4444', border: '#fecaca' }
}

function MiniScoreBar({ score }) {
  const s = scoreStyle(score)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div style={{ flex: 1, height: '4px', borderRadius: '99px', background: '#e2e8f0' }}>
        <div style={{ height: '100%', width: score != null ? `${score / 5 * 100}%` : '0%', borderRadius: '99px', background: s.bar, transition: 'width 0.6s ease' }} />
      </div>
      <span style={{ fontSize: '10px', fontWeight: 700, color: s.color, width: '26px', textAlign: 'right' }}>{score != null ? score : '—'}</span>
    </div>
  )
}

function CaseCard({ caseData, runStatus, onViewDetail }) {
  const isProcessing = runStatus === 'processing'
  const isDone = runStatus === 'completed'
  const s = isDone ? scoreStyle(caseData.overallScore) : { color: '#94a3b8', bg: '#f8fafc', bar: '#e2e8f0', border: '#e2e8f0' }

  return (
    <div style={{
      background: '#fff', borderRadius: '12px', border: `1.5px solid ${isDone ? s.border : '#e2e8f0'}`,
      padding: '14px 18px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      transition: 'border-color 0.3s, box-shadow 0.3s',
      animation: 'fadeSlideIn 0.3s ease',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>

        {/* Status icon */}
        <div style={{ flexShrink: 0 }}>
          {isProcessing ? (
            <div style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Loader size={18} color="#6366f1" style={{ animation: 'spin 1s linear infinite' }} />
            </div>
          ) : isDone ? (
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: s.bg, border: `1px solid ${s.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '11px', fontWeight: 800, color: s.color }}>{caseData.overallScore}</span>
            </div>
          ) : null}
        </div>

        {/* Patient info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: 700, color: '#4f46e5' }}>{caseData.chartNo}</span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#1e293b' }}>{caseData.name}</span>
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{caseData.age}歲{caseData.gender} · {caseData.noteDate}</span>
          </div>
          <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {isProcessing ? (
              <span style={{ color: '#6366f1', fontWeight: 500 }}>AI 分析中...</span>
            ) : isDone ? (
              caseData.diagnosis
            ) : null}
          </div>
        </div>

        {/* Score bars (shown when done) */}
        {isDone && (
          <div style={{ width: '280px', flexShrink: 0 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' }}>
              {SCORE_KEYS.map(key => (
                <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ fontSize: '9px', color: '#94a3b8', whiteSpace: 'nowrap', width: '64px', overflow: 'hidden', textOverflow: 'ellipsis', flexShrink: 0 }}>{key.slice(0, 7)}</span>
                  <MiniScoreBar score={caseData.scores[key]} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action */}
        {isDone && (
          <button onClick={() => onViewDetail(caseData)} style={{
            display: 'flex', alignItems: 'center', gap: '4px',
            padding: '6px 12px', borderRadius: '7px', fontSize: '11px', fontWeight: 600,
            color: '#4f46e5', background: '#eef2ff', border: '1px solid #c7d2fe', cursor: 'pointer',
            flexShrink: 0,
          }}>
            詳細 <ChevronRight size={11} />
          </button>
        )}
      </div>
    </div>
  )
}

function SummaryReport({ cases }) {
  const avg = +(cases.reduce((a, c) => a + c.overallScore, 0) / cases.length).toFixed(1)
  const passing = cases.filter(c => c.overallScore >= SCORE_TARGET).length
  const dimAvg = SCORE_KEYS.map(k => ({
    key: k,
    avg: +(cases.reduce((a, c) => a + c.scores[k], 0) / cases.length).toFixed(1),
  }))

  return (
    <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
        <FileBarChart size={14} color="#4f46e5" />
        <span style={{ fontSize: '13px', fontWeight: 700, color: '#334155' }}>批次審查摘要</span>
        <span style={{ fontSize: '11px', color: '#94a3b8', marginLeft: 'auto' }}>共 {cases.length} 筆</span>
      </div>

      {/* Top stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: '平均總分', value: avg, unit: '/ 5分', color: scoreStyle(avg).color, bg: scoreStyle(avg).bg, border: scoreStyle(avg).border },
          { label: '達標率', value: `${Math.round(passing / cases.length * 100)}%`, unit: `（${passing}/${cases.length} 筆）`, color: '#059669', bg: '#ecfdf5', border: '#6ee7b7' },
          { label: '需改善', value: cases.length - passing, unit: `筆 (< ${SCORE_TARGET}分)`, color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
        ].map(s => (
          <div key={s.label} style={{ padding: '14px', borderRadius: '10px', background: s.bg, border: `1px solid ${s.border}` }}>
            <div style={{ fontSize: '24px', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: '11px', fontWeight: 600, color: '#334155', marginTop: '4px' }}>{s.label}</div>
            <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '1px' }}>{s.unit}</div>
          </div>
        ))}
      </div>

      {/* Dimension breakdown */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <p style={{ fontSize: '10px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 4px' }}>各維度平均分</p>
        {dimAvg.map(d => {
          const s = scoreStyle(d.avg)
          return (
            <div key={d.key} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '11px', color: '#64748b', width: '160px', flexShrink: 0 }}>{d.key}</span>
              <div style={{ flex: 1, height: '6px', borderRadius: '99px', background: '#f1f5f9' }}>
                <div style={{ height: '100%', width: `${d.avg / 5 * 100}%`, borderRadius: '99px', background: s.bar }} />
              </div>
              <span style={{ fontSize: '11px', fontWeight: 700, color: s.color, width: '32px', textAlign: 'right' }}>{d.avg}</span>
              {d.avg >= SCORE_TARGET
                ? <span style={{ fontSize: '9px', color: '#059669', background: '#ecfdf5', border: '1px solid #6ee7b7', padding: '1px 6px', borderRadius: '4px', flexShrink: 0 }}>達標</span>
                : <span style={{ fontSize: '9px', color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca', padding: '1px 6px', borderRadius: '4px', flexShrink: 0 }}>待改善</span>
              }
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function ProcessingScreen({ mode, cases: inputCases, onBack, onImport }) {
  const [runCases, setRunCases] = useState([])
  const [runStatus, setRunStatus] = useState('idle')   // idle | running | done
  const [currentIdx, setCurrentIdx] = useState(0)
  const [detailCase, setDetailCase] = useState(null)
  const [importing, setImporting] = useState(false)

  function handleImport(completedCases) {
    setImporting(true)
    setTimeout(() => onImport(completedCases), 1600)
  }

  const label = mode === 'quick' ? '快速測試' : '批次審查'

  // Auto-start on mount
  useEffect(() => {
    const t = setTimeout(() => setRunStatus('running'), 600)
    return () => clearTimeout(t)
  }, [])

  // Streaming effect
  useEffect(() => {
    if (runStatus !== 'running') return
    if (currentIdx >= inputCases.length) {
      setRunStatus('done')
      return
    }

    // Show case as processing
    setRunCases(prev => [...prev, { ...inputCases[currentIdx], _status: 'processing' }])

    const processTime = 1200 + Math.random() * 800
    const timer = setTimeout(() => {
      // Mark as completed
      setRunCases(prev => prev.map((c, i) =>
        i === prev.length - 1 ? { ...c, _status: 'completed' } : c
      ))
      setCurrentIdx(prev => prev + 1)
    }, processTime)

    return () => clearTimeout(timer)
  }, [runStatus, currentIdx, inputCases])

  const completedCases = runCases.filter(c => c._status === 'completed')
  const progress = inputCases.length > 0 ? completedCases.length / inputCases.length : 0

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', display: 'flex', flexDirection: 'column' }}>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes fadeSlideIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: translateY(0) } }
      `}</style>

      {/* Header */}
      <header style={{
        background: '#fff', borderBottom: '1px solid #e2e8f0',
        padding: '0 32px', height: '60px', display: 'flex', alignItems: 'center',
        gap: '16px', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Stethoscope size={15} color="white" />
          </div>
          <span style={{ fontWeight: 700, fontSize: '15px', color: '#1e293b' }}>AI 病歷品質審查系統</span>
        </div>
        <div style={{ width: '1px', height: '20px', background: '#e2e8f0' }} />
        <button onClick={onBack} style={{
          display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px',
          color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer',
        }}>
          <ArrowLeft size={14} /> 返回設定
        </button>
        <div style={{ width: '1px', height: '20px', background: '#e2e8f0' }} />
        <span style={{ fontSize: '13px', fontWeight: 600, color: '#4f46e5' }}>
          {label}執行中 · 心臟內科 Progress Note
        </span>

        {/* Progress in header */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
          {runStatus === 'running' && (
            <Loader size={14} color="#6366f1" style={{ animation: 'spin 1s linear infinite' }} />
          )}
          {runStatus === 'done' && (
            <CheckCircle size={14} color="#059669" />
          )}
          <span style={{ fontSize: '13px', fontWeight: 600, color: runStatus === 'done' ? '#059669' : '#334155' }}>
            {completedCases.length} / {inputCases.length} 完成
          </span>
          {runStatus === 'done' && (
            <span style={{ fontSize: '11px', color: '#059669', background: '#ecfdf5', border: '1px solid #6ee7b7', padding: '3px 10px', borderRadius: '99px', fontWeight: 600 }}>
              審查完成
            </span>
          )}
        </div>
      </header>

      {/* Progress bar */}
      <div style={{ height: '3px', background: '#e2e8f0', flexShrink: 0 }}>
        <div style={{ height: '100%', width: `${progress * 100}%`, background: '#4f46e5', transition: 'width 0.4s ease' }} />
      </div>

      {/* Main */}
      <main style={{ flex: 1, padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '16px', minHeight: 0 }}>

        {/* Summary (when done) */}
        {runStatus === 'done' && <SummaryReport cases={completedCases} />}

        {/* Expert review CTA (when done) */}
        {runStatus === 'done' && (
          <div style={{
            background: '#eef2ff', border: '1.5px solid #c7d2fe', borderRadius: '12px',
            padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px',
          }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: '#e0e7ff', border: '1px solid #a5b4fc', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <UserCheck size={16} color="#4f46e5" />
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#3730a3' }}>AI 審查完成，進行專家確認</div>
              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                共 {completedCases.length} 筆 AI 審查結果，請專家逐筆確認後再提交委員審查系統
              </div>
            </div>
            <button
              onClick={() => handleImport(completedCases)}
              disabled={importing}
              style={{
                marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '8px',
                padding: '10px 24px', borderRadius: '10px', fontSize: '13px', fontWeight: 700,
                color: '#fff', background: importing ? '#a5b4fc' : '#4f46e5',
                border: 'none', cursor: importing ? 'wait' : 'pointer',
                boxShadow: importing ? 'none' : '0 2px 8px rgba(79,70,229,0.3)',
                transition: 'all 0.2s', flexShrink: 0,
              }}
            >
              {importing
                ? <><Loader size={14} style={{ animation: 'spin 1s linear infinite' }} /> 準備中...</>
                : <><UserCheck size={14} /> 進行專家審查</>
              }
            </button>
          </div>
        )}

        {/* Case stream */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <BarChart2 size={14} color="#94a3b8" />
            <span style={{ fontSize: '10px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {runStatus === 'done' ? '審查結果' : 'AI 即時審查進度'}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {runCases.map(c => (
              <CaseCard key={c.id} caseData={c} runStatus={c._status} onViewDetail={setDetailCase} />
            ))}
            {runStatus === 'running' && runCases.length === 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '16px', color: '#94a3b8', fontSize: '13px' }}>
                <Loader size={15} style={{ animation: 'spin 1s linear infinite' }} /> 正在初始化 RAG 管道...
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Case Detail Modal */}
      {detailCase && <CaseDetailModal caseData={detailCase} onClose={() => setDetailCase(null)} />}
    </div>
  )
}
