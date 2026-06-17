import { useState } from 'react'
import { ArrowLeft, Stethoscope, CheckCircle, Upload, UserCheck, FileText, BarChart2, Loader, Check, Send, Home, PenLine } from 'lucide-react'
import { SCORE_KEYS, SCORE_TARGET } from '../data/mockData'

function sc(s)  { return s >= 4 ? '#059669' : s >= 3 ? '#d97706' : '#dc2626' }
function sb(s)  { return s >= 4 ? '#ecfdf5' : s >= 3 ? '#fffbeb' : '#fef2f2' }
function sbr(s) { return s >= 4 ? '#6ee7b7' : s >= 3 ? '#fde68a' : '#fecaca' }

function generateNote(c) {
  const hasSOAP   = c.scores['SOAP格式完整性'] >= 3
  const hasPOMR   = c.scores['POMR問題列表記錄'] >= 3
  const hasFamily = c.scores['向家屬說明與衛教記錄'] >= 3
  const hasTeach  = c.scores['主治醫師病歷教學、指正或評論'] >= 3

  if (!hasSOAP) return `Progress Note — ${c.noteDate}\n\n（病歷格式不符 SOAP 標準，部分段落缺失）\n\n診斷：${c.diagnosis}\n\n病情說明：病患 ${c.name}，${c.age}歲${c.gender}，入院後持續治療中，今日病情穩定。生命徵象穩定，無急性症狀變化，繼續目前藥物治療。\n\n主治醫師：${c.physician}\n書寫時間：${c.noteDate} 09:32`

  return `Progress Note — ${c.noteDate}

S（主觀）：
  ${c.name}，${c.age}歲${c.gender}。主訴持續性胸悶，昨日較前稍緩解。
  端坐呼吸(-)，陣發性夜間呼吸困難(-)，下肢水腫較前改善。

O（客觀）：
  BP 128/80 mmHg・HR 76 bpm・RR 16/min・SpO₂ 97%・BW 72.3 kg
  心音規則，無雜音；雙肺呼吸音清；下肢水腫 +1/4
  ECG：Sinus rhythm，無新發 ST/T 變化
  Lab：BUN 22, Cr 1.3, Na 139, K 4.2, BNP 320 pg/mL

A（評估）：
  1. ${c.diagnosis}，病情趨穩，積極治療中
${hasPOMR
    ? '  [P] 問題列表：血壓控制中 / 腎功能輕度異常追蹤中 / BNP 趨勢下降'
    : '  （問題列表未更新）'}

P（計劃）：
  1. Aspirin 100 mg QD + Clopidogrel 75 mg QD（DAPT 持續）
  2. Carvedilol 6.25 mg BID（目標 25 mg BID，逐步滴定）
  3. Enalapril 5 mg BID，注意腎功能
  4. Furosemide 40 mg QD，監測每日體重${hasFamily ? `
  5. ✓ 已向家屬說明：病情進展、藥物副作用及出院後注意事項` : `
  5. （家屬衛教記錄缺乏）`}${hasTeach ? `
  6. ✓ 教學記錄：指導住院醫師 BNP 趨勢判讀及利尿劑調整原則` : ''}

主治醫師：${c.physician}
書寫時間：${c.noteDate} 09:32`
}

export default function ExpertReviewScreen({ cases, onBack, onHome }) {
  const [selected,     setSelected]     = useState(cases[0]?.id ?? null)
  const [checked,      setChecked]      = useState(new Set())
  const [expertScores, setExpertScores] = useState({})
  const [comments,     setComments]     = useState({})
  const [approved,     setApproved]     = useState(new Set())
  const [importing,    setImporting]    = useState(false)
  const [submitted,    setSubmitted]    = useState(false)
  const [submitResult, setSubmitResult] = useState(null)

  const allApproved    = approved.size === cases.length
  const c              = cases.find(x => x.id === selected)
  const pendingCases   = cases.filter(x => !approved.has(x.id))
  const pendingChecked = [...checked].filter(id => !approved.has(id))
  const isApproved     = c ? approved.has(c.id) : false
  const hasExpertMods  = c ? Object.keys(expertScores[c.id] ?? {}).length > 0 : false

  function adjustScore(caseId, dim, aiScore, delta) {
    const cur  = expertScores[caseId]?.[dim] ?? aiScore
    const next = Math.max(0, Math.min(5, cur + delta))
    setExpertScores(p => ({ ...p, [caseId]: { ...(p[caseId] ?? {}), [dim]: next } }))
  }

  function approveCases(ids) {
    setApproved(p => { const n = new Set(p); ids.forEach(id => n.add(id)); return n })
    setChecked(new Set())
    const next = cases.find(x => !ids.includes(x.id) && !approved.has(x.id))
    if (next) setSelected(next.id)
  }

  function handleImport() {
    setImporting(true)
    setTimeout(() => {
      const merged = cases.map(cas => {
        const exDims = expertScores[cas.id] ?? {}
        const scores = { ...cas.scores, ...exDims }
        const overallScore = +(SCORE_KEYS.reduce((a, k) => a + scores[k], 0) / SCORE_KEYS.length).toFixed(1)
        return { ...cas, scores, overallScore, expertComment: comments[cas.id] ?? '' }
      })
      const passing = merged.filter(c => c.overallScore >= SCORE_TARGET).length
      const now = new Date().toLocaleString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
      setSubmitResult({ total: merged.length, passing, failing: merged.length - passing, time: now })
      setImporting(false)
      setSubmitted(true)
    }, 1200)
  }

  if (submitted && submitResult) {
    return (
      <div style={{ minHeight: '100vh', background: '#f1f5f9', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0' }}>
        <div style={{ background: '#fff', borderRadius: '20px', border: '1px solid #e2e8f0', padding: '48px 56px', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', maxWidth: '480px', width: '100%', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
          {/* Icon */}
          <div style={{ width: '72px', height: '72px', borderRadius: '50%', background: '#ecfdf5', border: '2px solid #6ee7b7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Send size={30} color="#059669" />
          </div>

          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#1e293b', margin: '0 0 6px' }}>已成功傳送至外部系統</h2>
            <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>病歷品質審查結果已完成專家確認並送出</p>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', width: '100%' }}>
            {[
              { label: '送出筆數',  value: submitResult.total,   color: '#4f46e5', bg: '#eef2ff',  border: '#c7d2fe' },
              { label: '通過標準',  value: submitResult.passing,  color: '#059669', bg: '#ecfdf5',  border: '#6ee7b7' },
              { label: '需改善',    value: submitResult.failing,  color: '#dc2626', bg: '#fef2f2',  border: '#fecaca' },
            ].map(s => (
              <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: '10px', padding: '12px 8px' }}>
                <div style={{ fontSize: '22px', fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Metadata */}
          <div style={{ width: '100%', background: '#f8fafc', borderRadius: '10px', padding: '12px 16px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {[
              { label: '傳送時間',   value: submitResult.time },
              { label: '目標系統',   value: '病歷品質評分委員審查系統 v4.2.1' },
              { label: '傳輸方式',   value: 'HL7 FHIR R4 · API 推送' },
              { label: '審查科別',   value: '心臟內科 · Progress Note' },
            ].map(r => (
              <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                <span style={{ color: '#94a3b8' }}>{r.label}</span>
                <span style={{ fontWeight: 600, color: '#334155' }}>{r.value}</span>
              </div>
            ))}
          </div>

          <button onClick={onHome} style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '11px 28px', borderRadius: '10px', fontSize: '13px', fontWeight: 700, color: '#fff', background: '#4f46e5', border: 'none', cursor: 'pointer', boxShadow: '0 2px 8px rgba(79,70,229,0.25)' }}>
            <Home size={14} /> 返回首頁
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', display: 'flex', flexDirection: 'column' }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>

      {/* Header */}
      <header style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0 24px', height: '60px', display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Stethoscope size={15} color="white" />
        </div>
        <span style={{ fontWeight: 700, fontSize: '15px', color: '#1e293b' }}>AI 病歷品質審查系統</span>
        <div style={{ width: '1px', height: '20px', background: '#e2e8f0' }} />
        <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer' }}>
          <ArrowLeft size={14} /> 返回審查結果
        </button>
        <div style={{ width: '1px', height: '20px', background: '#e2e8f0' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <UserCheck size={14} color="#4f46e5" />
          <span style={{ fontSize: '13px', fontWeight: 700, color: '#4f46e5' }}>專家審查</span>
          <span style={{ fontSize: '11px', color: '#94a3b8', background: '#f1f5f9', padding: '1px 7px', borderRadius: '5px' }}>人工確認 · {cases.length} 筆</span>
        </div>
        <div style={{ flex: 1 }} />

        {/* Progress + import */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '12px', color: '#64748b' }}>
            已認可 <strong style={{ color: allApproved ? '#059669' : '#4f46e5' }}>{approved.size}</strong> / {cases.length} 筆
          </span>
          <div style={{ width: '80px', height: '6px', borderRadius: '3px', background: '#e2e8f0', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${approved.size / cases.length * 100}%`, background: allApproved ? '#059669' : '#4f46e5', transition: 'width 0.4s, background 0.4s', borderRadius: '3px' }} />
          </div>
          {allApproved && (
            <button onClick={handleImport} disabled={importing} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 16px', borderRadius: '8px', fontSize: '13px', fontWeight: 700, color: '#fff', background: importing ? '#94a3b8' : '#0d9488', border: 'none', cursor: importing ? 'not-allowed' : 'pointer', boxShadow: importing ? 'none' : '0 2px 8px rgba(13,148,136,0.3)', transition: 'all 0.2s' }}>
              {importing
                ? <><Loader size={13} style={{ animation: 'spin 1s linear infinite' }} /> 傳送中...</>
                : <><Send size={13} /> 送出至外部系統</>
              }
            </button>
          )}
        </div>
      </header>

      {/* Body */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '220px 1fr', height: 'calc(100vh - 60px)', overflow: 'hidden' }}>

        {/* Left: case list */}
        <div style={{ background: '#fff', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ padding: '10px 14px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <input
              type="checkbox"
              checked={pendingCases.length > 0 && pendingCases.every(x => checked.has(x.id))}
              onChange={e => setChecked(e.target.checked ? new Set(pendingCases.map(x => x.id)) : new Set())}
              style={{ width: '13px', height: '13px', accentColor: '#4f46e5', cursor: 'pointer', flexShrink: 0 }}
            />
            <span style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', flex: 1 }}>待審病歷</span>
            {pendingChecked.length > 0 && (
              <span style={{ fontSize: '10px', color: '#4f46e5', fontWeight: 600 }}>{pendingChecked.length} 選</span>
            )}
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {cases.map(cas => {
              const isSel      = selected === cas.id
              const isApp      = approved.has(cas.id)
              const isChecked  = checked.has(cas.id)
              const hasScoreMod = Object.entries(expertScores[cas.id] ?? {}).some(([dim, val]) => val !== cas.scores[dim])
              const hasComment  = !!(comments[cas.id]?.trim())
              const isModified  = hasScoreMod || hasComment
              return (
                <div key={cas.id} onClick={() => setSelected(cas.id)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '9px 14px', borderBottom: '1px solid #f8fafc', background: isSel ? '#eef2ff' : '#fff', cursor: 'pointer', transition: 'background 0.1s' }}>
                  <input
                    type="checkbox" checked={isChecked} disabled={isApp}
                    onClick={e => e.stopPropagation()}
                    onChange={e => setChecked(p => { const n = new Set(p); e.target.checked ? n.add(cas.id) : n.delete(cas.id); return n })}
                    style={{ width: '13px', height: '13px', accentColor: '#4f46e5', flexShrink: 0, cursor: isApp ? 'default' : 'pointer' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: isSel ? '#4f46e5' : '#1e293b', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cas.chartNo}</div>
                    <div style={{ fontSize: '10px', color: '#94a3b8' }}>{cas.name} · {cas.overallScore.toFixed(1)}/5</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
                    {isModified && (
                      <span title="專家已調整此筆記錄" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '16px', height: '16px', borderRadius: '4px', background: '#fffbeb', border: '1px solid #fde68a' }}>
                        <PenLine size={9} color="#d97706" />
                      </span>
                    )}
                    {isApp
                      ? <CheckCircle size={13} color="#059669" />
                      : <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: cas.overallScore >= SCORE_TARGET ? '#059669' : '#dc2626' }} />
                    }
                  </div>
                </div>
              )
            })}
          </div>

          {pendingChecked.length > 0 && (
            <div style={{ padding: '10px 12px', borderTop: '1px solid #e2e8f0', flexShrink: 0 }}>
              <button onClick={() => approveCases(pendingChecked)} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '9px', borderRadius: '8px', fontSize: '12px', fontWeight: 700, color: '#fff', background: '#4f46e5', border: 'none', cursor: 'pointer' }}>
                <Check size={13} /> 批次認可（{pendingChecked.length} 筆）
              </button>
            </div>
          )}
        </div>

        {/* Right: 3-panel */}
        {c ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', height: '100%', overflow: 'hidden' }}>

            {/* Panel 1: 原始病歷 */}
            <div style={{ borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ padding: '10px 16px', borderBottom: '1px solid #e2e8f0', background: '#fff', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileText size={12} color="#4f46e5" />
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>原始病歷</span>
                <span style={{ fontSize: '10px', color: '#94a3b8', marginLeft: 'auto' }}>Progress Note</span>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '14px' }}>
                <div style={{ background: '#fff', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                    <span style={{ fontFamily: 'monospace', fontSize: '11px', fontWeight: 800, color: '#4f46e5' }}>{c.chartNo}</span>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#1e293b' }}>{c.name}</span>
                    <span style={{ fontSize: '10px', color: '#94a3b8' }}>{c.age}歲{c.gender}</span>
                    <span style={{ marginLeft: 'auto', fontSize: '10px', color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{c.noteDate}</span>
                  </div>
                  <pre style={{ fontSize: '10.5px', color: '#334155', lineHeight: 1.9, whiteSpace: 'pre-wrap', fontFamily: 'ui-monospace, monospace', margin: 0 }}>{generateNote(c)}</pre>
                </div>
              </div>
            </div>

            {/* Panel 2: AI 審查結果 */}
            <div style={{ borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ padding: '10px 16px', borderBottom: '1px solid #e2e8f0', background: '#fff', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <BarChart2 size={12} color="#4f46e5" />
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>AI 審查結果</span>
                <span style={{ fontSize: '10px', color: '#94a3b8', marginLeft: 'auto' }}>claude-sonnet-4-6</span>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ background: sb(c.overallScore), border: `1px solid ${sbr(c.overallScore)}`, borderRadius: '10px', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '26px', fontWeight: 900, color: sc(c.overallScore), lineHeight: 1 }}>{c.overallScore.toFixed(1)}</span>
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#475569' }}>AI 總評分 / 5 分</div>
                    <div style={{ fontSize: '10px', color: '#94a3b8', marginTop: '2px' }}>{c.overallScore >= SCORE_TARGET ? '✓ 通過院內標準' : '✗ 低於及格線'}</div>
                  </div>
                </div>

                {SCORE_KEYS.map(dim => {
                  const s = c.scores[dim]
                  return (
                    <div key={dim} style={{ background: '#fff', borderRadius: '8px', border: '1px solid #f1f5f9', padding: '8px 12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                        <span style={{ fontSize: '11px', color: '#475569' }}>{dim}</span>
                        <span style={{ fontSize: '12px', fontWeight: 800, color: sc(s), background: sb(s), border: `1px solid ${sbr(s)}`, padding: '1px 8px', borderRadius: '99px' }}>{s} / 5</span>
                      </div>
                      <div style={{ height: '3px', borderRadius: '2px', background: '#f1f5f9' }}>
                        <div style={{ height: '100%', width: `${s / 5 * 100}%`, background: sc(s), borderRadius: '2px' }} />
                      </div>
                    </div>
                  )
                })}

                {c.issues?.length > 0 && (
                  <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '10px', fontWeight: 700, color: '#dc2626', marginBottom: '6px' }}>⚠ 發現問題</div>
                    {c.issues.map((iss, i) => <div key={i} style={{ fontSize: '11px', color: '#7f1d1d', lineHeight: 1.7 }}>• {iss}</div>)}
                  </div>
                )}

                {c.suggestions?.length > 0 && (
                  <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '10px', fontWeight: 700, color: '#d97706', marginBottom: '6px' }}>💡 改善建議</div>
                    {c.suggestions.map((sug, i) => <div key={i} style={{ fontSize: '11px', color: '#92400e', lineHeight: 1.7 }}>→ {sug}</div>)}
                  </div>
                )}
              </div>
            </div>

            {/* Panel 3: 專家評分 */}
            <div style={{ background: '#fafafa', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ padding: '10px 16px', borderBottom: '1px solid #e2e8f0', background: '#fff', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <UserCheck size={12} color="#4f46e5" />
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>專家評分</span>
                {isApproved && <span style={{ fontSize: '10px', color: '#059669', background: '#ecfdf5', border: '1px solid #6ee7b7', padding: '1px 7px', borderRadius: '99px', marginLeft: 'auto' }}>✓ 已認可</span>}
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {SCORE_KEYS.map((dim, idx) => {
                  const aiScore  = c.scores[dim]
                  const exScore  = expertScores[c.id]?.[dim]
                  const display  = exScore !== undefined ? exScore : aiScore
                  const modified = exScore !== undefined && exScore !== aiScore
                  const reason   = c.reasoning?.[dim]
                  return (
                    <div key={dim} style={{ background: '#fff', borderRadius: '8px', border: `1px solid ${modified ? '#c7d2fe' : '#e2e8f0'}`, padding: '9px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: reason ? '6px' : '6px' }}>
                        <span style={{ fontSize: '10px', color: '#475569' }}>
                          <span style={{ fontSize: '9px', fontWeight: 700, color: '#4f46e5', background: '#eef2ff', padding: '1px 4px', borderRadius: '3px', marginRight: '5px' }}>{idx + 1}</span>
                          {dim}
                        </span>
                        {modified && <span style={{ fontSize: '9px', color: '#4f46e5', background: '#eef2ff', padding: '1px 5px', borderRadius: '3px' }}>已調整</span>}
                      </div>
                      {reason && (
                        <div style={{ padding: '5px 8px', marginBottom: '7px', background: '#f8fafc', borderLeft: '2px solid #c7d2fe', borderRadius: '0 4px 4px 0', fontSize: '10px', color: '#64748b', lineHeight: 1.65 }}>
                          {reason}
                        </div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '10px', color: '#94a3b8', flexShrink: 0 }}>AI: <strong>{aiScore}</strong></span>
                        <div style={{ flex: 1 }} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <button disabled={isApproved} onClick={() => adjustScore(c.id, dim, aiScore, -1)} style={{ width: '22px', height: '22px', borderRadius: '5px', border: '1px solid #e2e8f0', background: '#fff', cursor: isApproved ? 'default' : 'pointer', fontSize: '14px', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>−</button>
                          <span style={{ fontSize: '14px', fontWeight: 800, color: sc(display), background: sb(display), border: `1px solid ${sbr(display)}`, minWidth: '38px', textAlign: 'center', borderRadius: '6px', padding: '2px 4px' }}>{display}</span>
                          <button disabled={isApproved} onClick={() => adjustScore(c.id, dim, aiScore, +1)} style={{ width: '22px', height: '22px', borderRadius: '5px', border: '1px solid #e2e8f0', background: '#fff', cursor: isApproved ? 'default' : 'pointer', fontSize: '14px', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>＋</button>
                        </div>
                      </div>
                    </div>
                  )
                })}

                <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', padding: '10px 12px' }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#94a3b8', marginBottom: '5px' }}>專家備註</div>
                  <textarea
                    disabled={isApproved}
                    value={comments[c.id] ?? ''}
                    onChange={e => setComments(p => ({ ...p, [c.id]: e.target.value }))}
                    placeholder="輸入審查意見或補充說明..."
                    style={{ width: '100%', minHeight: '64px', fontSize: '11px', color: '#334155', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '7px 10px', resize: 'vertical', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box', background: isApproved ? '#f8fafc' : '#fff' }}
                  />
                </div>

                {!isApproved ? (
                  <button onClick={() => approveCases([c.id])} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', padding: '12px', borderRadius: '9px', fontSize: '13px', fontWeight: 700, color: '#fff', background: '#4f46e5', border: 'none', cursor: 'pointer', boxShadow: '0 2px 8px rgba(79,70,229,0.25)' }}>
                    <Check size={15} /> 認可此病歷
                  </button>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', padding: '12px', borderRadius: '9px', fontSize: '13px', fontWeight: 700, color: '#059669', background: '#ecfdf5', border: '1px solid #6ee7b7' }}>
                    <CheckCircle size={15} /> 已認可
                  </div>
                )}

                {hasExpertMods && !isApproved && (
                  <button onClick={() => setExpertScores(p => ({ ...p, [c.id]: {} }))} style={{ fontSize: '10px', color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', textAlign: 'center', padding: 0 }}>
                    重置為 AI 評分
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '13px' }}>
            請選擇左側病歷進行審查
          </div>
        )}
      </div>
    </div>
  )
}
