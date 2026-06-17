import { useState } from 'react'
import { X, AlertCircle, Lightbulb, FileText } from 'lucide-react'
import { SCORE_KEYS, SCORE_TARGET } from '../data/mockData'

function scoreStyle(s) {
  if (s >= 4) return { color: '#059669', bg: '#ecfdf5', bar: '#059669', border: '#6ee7b7' }
  if (s >= 3) return { color: '#d97706', bg: '#fffbeb', bar: '#f59e0b', border: '#fde68a' }
  return              { color: '#dc2626', bg: '#fef2f2', bar: '#ef4444', border: '#fecaca' }
}

function ScoreBar({ label, score, reasoning }) {
  const s = scoreStyle(score)
  return (
    <div style={{ padding: '14px 16px', borderRadius: '10px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>{label}</span>
        <span style={{ fontSize: '14px', fontWeight: 800, color: s.color, background: s.bg, border: `1px solid ${s.border}`, padding: '2px 10px', borderRadius: '99px' }}>{score} / 5</span>
      </div>
      <div style={{ height: '5px', borderRadius: '99px', background: '#e2e8f0', marginBottom: '10px' }}>
        <div style={{ height: '100%', width: `${score / 5 * 100}%`, borderRadius: '99px', background: s.bar, transition: 'width 0.5s ease' }} />
      </div>
      {reasoning && (
        <p style={{ fontSize: '11px', color: '#475569', lineHeight: 1.65, margin: 0 }}>{reasoning}</p>
      )}
    </div>
  )
}

export default function CaseDetailModal({ caseData, onClose }) {
  const [tab, setTab] = useState('scores')
  const s = scoreStyle(caseData.overallScore)

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.55)',
      backdropFilter: 'blur(4px)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 60, padding: '24px',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: '#f8fafc', borderRadius: '20px', boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
        width: '100%', maxWidth: '760px', maxHeight: '90vh',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
        border: '1px solid #e2e8f0',
      }}>
        {/* Modal Header */}
        <div style={{
          padding: '20px 24px', background: '#fff', borderBottom: '1px solid #e2e8f0',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '15px', fontWeight: 700, color: '#1e293b' }}>病歷品質審查報告</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '3px' }}>
                <span style={{ fontFamily: 'monospace', fontSize: '12px', fontWeight: 700, color: '#4f46e5' }}>{caseData.chartNo}</span>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>{caseData.name} · {caseData.age}歲{caseData.gender} · {caseData.noteDate}</span>
                <span style={{ fontSize: '11px', color: '#64748b', background: '#f1f5f9', padding: '1px 7px', borderRadius: '5px' }}>{caseData.physician}</span>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 800, color: s.color, lineHeight: 1 }}>{caseData.overallScore.toFixed(1)}</div>
              <div style={{ fontSize: '9px', color: '#94a3b8', marginTop: '2px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>平均分 / 5</div>
            </div>
            <button onClick={onClose} style={{
              width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#64748b',
            }}><X size={15} /></button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0 24px', display: 'flex', gap: '2px', flexShrink: 0 }}>
          {[{ key: 'scores', label: '評分明細' }, { key: 'note', label: '原始病歷' }].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              padding: '12px 16px', fontSize: '13px', fontWeight: tab === t.key ? 600 : 400,
              border: 'none', background: 'none', cursor: 'pointer',
              color: tab === t.key ? '#4f46e5' : '#94a3b8',
              borderBottom: `2px solid ${tab === t.key ? '#4f46e5' : 'transparent'}`,
              marginBottom: '-1px',
            }}>{t.label}</button>
          ))}
        </div>

        {/* Content */}
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '20px 24px' }}>
          {tab === 'scores' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

              {/* Diagnosis tag */}
              <div style={{ fontSize: '12px', color: '#64748b', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 14px' }}>
                <span style={{ fontWeight: 700, color: '#334155' }}>診斷：</span>{caseData.diagnosis}
              </div>

              {/* Score cards */}
              {SCORE_KEYS.map(key => (
                <ScoreBar key={key} label={key} score={caseData.scores[key]} reasoning={caseData.reasoning?.[key]} />
              ))}

              {/* Issues */}
              {caseData.issues?.length > 0 && (
                <div style={{ padding: '14px 16px', borderRadius: '10px', background: '#fef9f9', border: '1px solid #fecaca' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                    <AlertCircle size={13} color="#dc2626" />
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.05em' }}>發現問題 ({caseData.issues.length})</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {caseData.issues.map((issue, i) => (
                      <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                        <span style={{ color: '#ef4444', fontSize: '11px', flexShrink: 0, marginTop: '1px' }}>•</span>
                        <span style={{ fontSize: '11px', color: '#475569', lineHeight: 1.6 }}>{issue}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              {caseData.suggestions?.length > 0 && (
                <div style={{ padding: '14px 16px', borderRadius: '10px', background: '#fffdf0', border: '1px solid #fde68a' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
                    <Lightbulb size={13} color="#d97706" />
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#d97706', textTransform: 'uppercase', letterSpacing: '0.05em' }}>改善建議 ({caseData.suggestions.length})</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {caseData.suggestions.map((s, i) => (
                      <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                        <span style={{ fontSize: '9px', fontWeight: 700, color: '#d97706', background: '#fef3c7', border: '1px solid #fde68a', padding: '1px 5px', borderRadius: '4px', flexShrink: 0, marginTop: '2px', whiteSpace: 'nowrap' }}>建議 {i + 1}</span>
                        <span style={{ fontSize: '11px', color: '#475569', lineHeight: 1.65 }}>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{
              background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0',
              padding: '20px 24px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
                <FileText size={13} color="#94a3b8" />
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>原始 Progress Note · {caseData.noteDate}</span>
              </div>
              <pre style={{ fontSize: '12px', color: '#334155', lineHeight: 1.8, margin: 0, whiteSpace: 'pre-wrap', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
                {caseData.note}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 24px', background: '#fff', borderTop: '1px solid #e2e8f0',
          display: 'flex', justifyContent: 'flex-end', flexShrink: 0,
        }}>
          <button onClick={onClose} style={{
            padding: '8px 24px', borderRadius: '8px', fontSize: '13px', fontWeight: 600,
            color: '#475569', background: '#f1f5f9', border: '1px solid #e2e8f0', cursor: 'pointer',
          }}>關閉</button>
        </div>
      </div>
    </div>
  )
}
