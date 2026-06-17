import { useState } from 'react'
import { Stethoscope, Calendar, Database, Zap, PlayCircle, ChevronRight, CheckCircle } from 'lucide-react'
import { BATCH_CASES, RAG_KNOWLEDGE_BASE } from '../data/mockData'

function getMonthRange() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const last = new Date(y, now.getMonth() + 1, 0).getDate()
  return { start: `${y}-${m}-01`, end: `${y}-${m}-${String(last).padStart(2, '0')}` }
}

const INPUT = {
  height: '36px', padding: '0 10px', borderRadius: '8px',
  border: '1.5px solid #e2e8f0', fontSize: '12px', color: '#334155',
  background: '#fff', outline: 'none', fontFamily: 'inherit',
}

export default function ScheduleScreen({ onStart, onValidate }) {
  const def = getMonthRange()
  const [startDate, setStartDate] = useState(def.start)
  const [endDate, setEndDate] = useState(def.end)

  const filteredBatch = BATCH_CASES.filter(c => c.noteDate >= startDate && c.noteDate <= endDate)

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <header style={{
        background: '#fff', borderBottom: '1px solid #e2e8f0',
        padding: '0 32px', height: '60px', display: 'flex', alignItems: 'center',
        gap: '12px', flexShrink: 0, boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      }}>
        <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Stethoscope size={15} color="white" />
        </div>
        <span style={{ fontWeight: 700, fontSize: '15px', color: '#1e293b' }}>AI 病歷品質審查系統</span>
        <div style={{ width: '1px', height: '20px', background: '#e2e8f0' }} />
        <span style={{ fontSize: '12px', color: '#94a3b8' }}>心臟內科 · Progress Note QA · POC Demo</span>
      </header>

      {/* Main */}
      <main style={{ flex: 1, padding: '32px', display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', alignItems: 'start' }}>

        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* 頁標題 */}
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#1e293b', margin: 0 }}>排程審查設定</h1>
            <p style={{ fontSize: '13px', color: '#94a3b8', margin: '4px 0 0' }}>設定審查範圍後，AI 將自動批次分析並產出品質評分報告</p>
          </div>

          {/* 設定卡片 */}
          <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 16px' }}>審查設定</p>

            {/* 科別 */}
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '12px 20px', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>科別</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#4f46e5', background: '#eef2ff', border: '1px solid #c7d2fe', padding: '4px 12px', borderRadius: '99px' }}>心臟內科</span>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>（本 POC 固定科別）</span>
              </div>

              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>病歷類型</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Progress Note</span>
              </div>

              <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>日期區間</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar size={14} color="#94a3b8" />
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={INPUT}
                  onFocus={e => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)' }}
                  onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none' }} />
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>～</span>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} style={INPUT}
                  onFocus={e => { e.target.style.borderColor = '#6366f1'; e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)' }}
                  onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none' }} />
                <button onClick={() => { const r = getMonthRange(); setStartDate(r.start); setEndDate(r.end) }} style={{
                  height: '36px', padding: '0 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 600,
                  color: '#4f46e5', background: '#eef2ff', border: '1px solid #c7d2fe', cursor: 'pointer',
                }}>本月</button>
              </div>
            </div>

            {/* 預覽筆數 */}
            <div style={{
              marginTop: '20px', padding: '14px 16px', borderRadius: '10px',
              background: '#f8fafc', border: '1px solid #e2e8f0',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <span style={{ fontSize: '12px', color: '#64748b' }}>符合條件的病歷</span>
              <span style={{ fontSize: '18px', fontWeight: 800, color: '#4f46e5' }}>{filteredBatch.length} 筆</span>
            </div>
          </div>

          {/* 病歷預覽列表 */}
          <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>待審病歷預覽</p>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>共 {filteredBatch.length} 筆</span>
            </div>
            {filteredBatch.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>此區間無病歷資料</div>
            ) : (
              <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                {filteredBatch.map((c, i) => (
                  <div key={c.id} style={{
                    display: 'grid', gridTemplateColumns: '28px 1fr auto',
                    padding: '10px 20px', gap: '12px', alignItems: 'center',
                    borderBottom: i < filteredBatch.length - 1 ? '1px solid #f8fafc' : 'none',
                  }}>
                    <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>{i + 1}</span>
                    <div>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b', fontFamily: 'monospace' }}>{c.chartNo}</span>
                      <span style={{ fontSize: '11px', color: '#94a3b8', marginLeft: '8px' }}>{c.name}・{c.age}歲・{c.noteDate}</span>
                    </div>
                    <span style={{ fontSize: '10px', color: '#64748b', background: '#f1f5f9', padding: '2px 8px', borderRadius: '5px' }}>{c.diagnosis.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 操作按鈕 */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={onValidate} style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              padding: '14px', borderRadius: '12px', fontSize: '14px', fontWeight: 600,
              color: '#4f46e5', background: '#fff', border: '1.5px solid #c7d2fe',
              cursor: 'pointer', transition: 'background 0.15s',
            }}
              onMouseEnter={e => e.currentTarget.style.background = '#f5f3ff'}
              onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
              <Zap size={16} />
              模型驗證測試
            </button>
            <button onClick={() => onStart('batch', filteredBatch)} disabled={filteredBatch.length === 0} style={{
              flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              padding: '14px', borderRadius: '12px', fontSize: '14px', fontWeight: 600,
              color: '#fff', background: filteredBatch.length === 0 ? '#cbd5e1' : '#4f46e5',
              border: 'none', cursor: filteredBatch.length === 0 ? 'not-allowed' : 'pointer',
              boxShadow: filteredBatch.length === 0 ? 'none' : '0 2px 8px rgba(79,70,229,0.3)',
            }}>
              <PlayCircle size={16} />
              開始批次審查 {filteredBatch.length > 0 && `（${filteredBatch.length} 筆）`}
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        {/* Right column — RAG 架構說明 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

          {/* RAG 架構圖示 */}
          <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <p style={{ fontSize: '10px', fontWeight: 800, color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Database size={12} /> AI 模型架構
            </p>

            {/* RAG Flow */}
            {[
              { step: '1', label: '病歷載入', desc: 'Progress Note 文字擷取', color: '#4f46e5', bg: '#eef2ff' },
              { step: '↓', label: '', desc: '', color: '#e2e8f0', bg: 'transparent', isDivider: true },
              { step: '2', label: '知識庫檢索', desc: '從知識庫找相關評分標準', color: '#059669', bg: '#ecfdf5' },
              { step: '↓', label: '', desc: '', color: '#e2e8f0', bg: 'transparent', isDivider: true },
              { step: '3', label: '病審分析', desc: '六項評分 + 理由 + 建議', color: '#d97706', bg: '#fffbeb' },
              { step: '↓', label: '', desc: '', color: '#e2e8f0', bg: 'transparent', isDivider: true },
              { step: '4', label: '結果輸出', desc: '報告產出，即時顯示', color: '#7c3aed', bg: '#f5f3ff' },
            ].map((item, i) => item.isDivider ? (
              <div key={i} style={{ display: 'flex', justifyContent: 'center', color: '#cbd5e1', fontSize: '14px', margin: '2px 0' }}>↓</div>
            ) : (
              <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '4px' }}>
                <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: item.bg, border: `1px solid ${item.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: '9px', fontWeight: 800, color: item.color }}>{item.step}</span>
                </div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>{item.label}</div>
                  <div style={{ fontSize: '10px', color: '#94a3b8' }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* 知識庫狀態 */}
          <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 14px' }}>知識庫狀態</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {RAG_KNOWLEDGE_BASE.map(kb => (
                <div key={kb.name} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <CheckCircle size={13} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{kb.name}</div>
                    <div style={{ fontSize: '10px', color: '#94a3b8' }}>{kb.type} · {kb.items} 筆文件</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 六項評分說明 */}
          <div style={{ background: '#fff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
            <p style={{ fontSize: '10px', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', margin: '0 0 12px' }}>六項評分維度</p>
            {['SOAP格式完整性', 'POMR問題列表記錄', '病情描述完整性與邏輯性', '主治醫師親自書寫', '向家屬說明與衛教記錄', '主治醫師病歷教學、指正或評論'].map((d, i) => (
              <div key={d} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '5px 0', borderBottom: i < 5 ? '1px solid #f8fafc' : 'none' }}>
                <span style={{ fontSize: '9px', fontWeight: 700, color: '#4f46e5', background: '#eef2ff', padding: '1px 6px', borderRadius: '4px', flexShrink: 0 }}>{i + 1}</span>
                <span style={{ fontSize: '11px', color: '#334155', fontWeight: 500 }}>{d}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
