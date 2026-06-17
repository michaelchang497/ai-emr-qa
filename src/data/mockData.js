export const SCORE_KEYS = [
  'SOAP格式完整性',
  'POMR問題列表記錄',
  '病情描述完整性與邏輯性',
  '主治醫師親自書寫',
  '向家屬說明與衛教記錄',
  '主治醫師病歷教學、指正或評論',
]

export const SCORE_TARGET = 4  // 及格線（5分制）

// ── Progress Note 內容 ─────────────────────────────────────────────────
const NOTE_GOOD = `S: 67 y/o male, Acute STEMI s/p primary PCI (LAD proximal, DES, 2026-05-28), POD#6
Chief complaint: mild exertional dyspnea, no resting chest pain
- No palpitations, no orthopnea, no paroxysmal nocturnal dyspnea
- All medications taken as prescribed; good tolerance

O:
BP: 118/72 mmHg  |  HR: 68 bpm (regular)  |  RR: 16/min  |  T: 36.5°C  |  SpO2: 98% (RA)  |  Weight: 72 kg
PE:
  General: Alert, oriented, no acute distress
  CV: RRR, no S3/S4, no murmurs, no rubs
  Resp: Clear bilaterally, no crackles, no wheezes
  Abd: Soft, non-tender, normoactive BS
  Ext: No pedal edema; radial access site clean, no hematoma
Labs: Na 138, K 4.1, Cr 1.1 (↓ from 1.8, improving), TropT 0.45 (↓ trending)

A:
1. Acute anterior STEMI s/p primary PCI (DES at LAD proximal) — Day 6, hemodynamically stable, no recurrent ischemia
2. HFrEF (LVEF 42% by Echo 2026-05-29) — compensated, no signs of fluid overload
3. AKI (contrast-induced) — resolved, Cr returning to baseline
4. Essential hypertension — controlled on current regimen
5. T2DM — glucose monitoring, metformin held due to recent contrast exposure

P:
- DAPT: ASA 100mg QD + Clopidogrel 75mg QD × 12 months (do not discontinue)
- Carvedilol 6.25mg BID (plan up-titration to 12.5mg BID next week if HR/BP tolerated)
- Ramipril 5mg QD (recheck K+ and Cr in 1 week)
- Rosuvastatin 20mg QD (LDL target <55 mg/dL per AHA/ACC guideline)
- Hold Metformin; restart in 2 weeks when Cr confirmed stable
- Repeat Echo in 4 weeks to reassess LVEF
- Cardiac rehabilitation referral placed today (outpatient program)
- Plan discharge tomorrow if remains stable overnight
- Follow-up cardiology clinic in 2 weeks (2026-06-24)
- Patient educated: warning signs (chest pain, worsening SOB), medication adherence, dietary restriction (low-Na), activity guidelines`

const NOTE_FAIR = `S: Patient with STEMI post PCI, POD #4. Feeling better today. Mild shortness of breath when walking.

O:
BP 132/78, HR 74, RR 18, SpO2 96%
PE: alert, heart regular, lungs with mild bibasilar crackles, no significant edema

A:
1. Acute STEMI s/p primary PCI, Day 4, stable
2. HFrEF (EF 42%) - appears compensated
3. Hypertension - partially controlled
4. DM type 2

P:
- Continue current medications (ASA, Clopidogrel, Carvedilol, Ramipril, Statin)
- Monitor renal function
- Low sodium diet
- Will discuss discharge plan tomorrow`

const NOTE_POOR = `S: Pt stable. No complaints.

O: VSS. BP 128/80.

A: STEMI post PCI, stable. HTN. DM.

P: Continue meds. F/U.`

const NOTE_FAIR2 = `S: 55 y/o female with unstable angina, post medication adjustment x2 days.
Patient reports reduced chest tightness, no radiation, no diaphoresis.

O:
BP: 124/76  HR: 62  RR: 16  T: 36.8  SpO2: 97%
PE: General OK. CV: regular rhythm. Resp: clear. No edema.
ECG today: no ST changes compared to admission.

A:
1. Unstable angina (NSTEMI ruled out, serial troponin negative)
2. Hypertension - on treatment
3. Dyslipidemia - on statin

P:
- Aspirin 100mg + Ticagrelor 90mg BID (ACS protocol)
- Bisoprolol 5mg QD
- Atorvastatin 40mg QD (LDL recheck in 4 weeks)
- Schedule stress test or coronary CTA as outpatient
- Discharge today if no further events
- Follow-up cardiologist in 2 weeks`

const NOTE_POOR2 = `S: 72 y/o male, heart failure patient. SOB improved slightly.

O:
Vitals taken. Weight not recorded today.
Auscultation done.

A: CHF exacerbation - improving
Also has AF and CKD.

P: Continue diuretics. Adjust as needed.`

const NOTE_GOOD2 = `S: 72 y/o male with chronic HFrEF (LVEF 30%), AF (on anticoagulation), and CKD Stage 3b.
Admitted for acute decompensated HF (ADHF). Day 5 of IV furosemide therapy.
Today: SOB significantly improved (NYHA II → I), orthopnea resolved, able to walk to bathroom without dyspnea.
Weight today: 68.5 kg (from 73.2 kg at admission — net fluid removal 4.7 kg)

O:
BP: 112/68  |  HR: 76 bpm (AF rhythm, controlled)  |  RR: 14/min  |  T: 36.6°C  |  SpO2: 97% (RA)
Weight: 68.5 kg (↓4.7 kg from admission)
PE:
  General: Alert, comfortable at rest
  CV: Irregular rhythm (AF), no S3, no murmurs
  Resp: Breath sounds clear bilaterally (previously crackles to mid-lung fields)
  Abd: Soft, mild RUQ tenderness (hepatomegaly improved)
  Ext: Trace bilateral ankle edema (from 3+ pitting)
Labs: BNP 850 (↓ from 3200), Cr 1.8 (baseline 1.6, acceptable), K 4.0, Na 136

A:
1. ADHF (decompensated HFrEF, LVEF 30%) — significant clinical improvement, near-dry weight
2. Chronic AF — rate controlled (HR 76), anticoagulated with Apixaban (dose-adjusted for CKD)
3. CKD Stage 3b — Cr slightly above baseline (acceptable given aggressive diuresis)
4. Hypertension — BP slightly low today, hold ACEi temporarily

P:
- Transition IV furosemide → oral furosemide 80mg BID today (test tolerance)
- Hold ACEi for 24h; restart tomorrow if BP >100 systolic
- Continue Apixaban 2.5mg BID (dose-adjusted: age ≥80 OR Cr ≥1.5 OR weight ≤60kg — meets Cr criteria)
- Repeat BMP tomorrow (monitor K+ with dose increase)
- Echo scheduled for 2026-06-18 (reassess LVEF)
- Target discharge 2026-06-20 if oral diuretic tolerated and weight stable
- HF clinic follow-up in 1 week post-discharge (2026-06-27)
- Educated on daily weight monitoring (alert if +2kg in 2 days), fluid restriction 1.5L/day, low-sodium diet`

const NOTE_FAIR3 = `S: 58 y/o male with new onset AF, presenting with palpitations x2 days. Now rate-controlled.
Palpitations improved on medication. No chest pain, no syncope.

O:
BP 138/84, HR 88 (irregular), RR 18, SpO2 96%
PE: irregular heart rhythm confirmed, no significant murmurs, no edema

A:
1. New onset AF - rate controlled
2. Hypertension
3. Rule out secondary causes (thyroid ordered)

P:
- Bisoprolol 5mg QD for rate control
- Anticoagulation: NOAC initiated (CHA2DS2-VASc score = 2)
- TSH pending
- Echo ordered
- Hematology and cardiology aware`

const NOTE_POOR3 = `S: chest pain resolved. better today.

O: stable vitals

A: ACS - improving
Continue treatment.

P: discharge planning tomorrow`

const NOTE_FAIR4 = `S: 63 y/o female, Takotsubo cardiomyopathy (stress cardiomyopathy) following bereavement stress event.
Day 3, chest pain resolved, dyspnea improved.

O:
BP: 126/80  HR: 78  RR: 16  T: 36.5  SpO2: 98%
PE: alert, cooperative; CV regular, faint S4; Resp: clear; Ext: no edema
Echo repeat today: LVEF improved from 25% → 40% (apical ballooning partially resolved)

A:
1. Takotsubo cardiomyopathy — improving (LVEF recovering)
2. Anxiety/emotional stress trigger — psychiatry consulted
3. Hypertension (underlying) — monitored

P:
- Continue ACEi (Enalapril 5mg BID) and low-dose beta-blocker (Metoprolol 25mg BID)
- Avoid catecholamine agents
- Repeat Echo in 4-6 weeks (expect full LVEF recovery)
- Psychiatry follow-up recommended post-discharge
- Discharge plan: Day 5-6 if stable
- Outpatient cardiology follow-up in 3 weeks`

const NOTE_POOR4 = `Progress note:
S: patient OK

O: BP 140/90
Heart sounds checked.

A: Hypertensive heart disease
   Other conditions stable

P: Adjust antihypertensive
   Monitor`

// ── 主要資料庫 ────────────────────────────────────────────────────────────
export const BATCH_CASES = [
  {
    id: 'PN-20260603-001', chartNo: 'A123456789', name: '王○○', age: 67, gender: '男',
    physician: '林○○ 醫師', noteDate: '2026-06-03', diagnosis: 'Acute STEMI s/p Primary PCI',
    overallScore: 4.7,
    scores: { 'SOAP格式完整性': 5, 'POMR問題列表記錄': 5, '病情描述完整性與邏輯性': 5, '主治醫師親自書寫': 5, '向家屬說明與衛教記錄': 4, '主治醫師病歷教學、指正或評論': 4 },
    issues: [
      '向家屬說明衛教記錄未標注執行者身分及家屬理解程度',
      '主治醫師未留下正式指正或教學評論文字',
    ],
    suggestions: [
      '建議在衛教記錄中標注執行者（如「主治醫師向病患及家屬說明 DAPT 重要性，家屬表示理解」）',
      '建議加入主治醫師對住院醫師的指導意見（如「LVEF 追蹤計劃與指引一致，Ramipril 劑量調整決策正確」）',
    ],
    reasoning: {
      'SOAP格式完整性': 'S/O/A/P 四段完整且詳盡：S 含主訴與否認症狀；O 含六項生命徵象及 Labs；A 含五項診斷評估；P 含具體藥物計劃及出院安排，整體達最高標準。',
      'POMR問題列表記錄': '問題列表完整記錄五項問題（STEMI、HFrEF、AKI、HTN、DM），每項均有當日評估說明，持續更新，符合最高標準。',
      '病情描述完整性與邏輯性': '症狀量化（exertional dyspnea 改善）、實驗室趨勢（TropT 下降、Cr 改善）、診斷邏輯連結清晰，推理完整精確。',
      '主治醫師親自書寫': '病歷內容詳盡，臨床推理深入，藥物劑量選擇有明確指引依據，顯示主治醫師親自書寫並審閱。',
      '向家屬說明與衛教記錄': '末段記錄 Patient educated 涵蓋警示症狀、藥物依從性、飲食及活動限制，但未明確記錄執行者身分及家屬理解程度。',
      '主治醫師病歷教學、指正或評論': '臨床推理邏輯清楚呈現，具隱性教學價值，但無明確的主治醫師教學意見或正式指正文字。',
    },
    note: NOTE_GOOD,
  },
  {
    id: 'PN-20260604-002', chartNo: 'B234567890', name: '陳○○', age: 55, gender: '女',
    physician: '張○○ 醫師', noteDate: '2026-06-04', diagnosis: 'Unstable Angina (NSTEMI ruled out)',
    overallScore: 3.2,
    scores: { 'SOAP格式完整性': 4, 'POMR問題列表記錄': 3, '病情描述完整性與邏輯性': 3, '主治醫師親自書寫': 4, '向家屬說明與衛教記錄': 3, '主治醫師病歷教學、指正或評論': 2 },
    issues: [
      'POMR 問題評估說明簡略，缺乏量化數據',
      '後續影像評估方式（壓力測試或 CTA）選擇依據未說明',
      '無主治醫師教學評論或指正',
    ],
    suggestions: [
      '為每個問題加入當日狀態更新（如「UA - serial troponin x3 all negative, low risk, plan discharge」）',
      '冠狀動脈評估應說明選擇邏輯（依 HEART score 或臨床風險分層決定）',
      '建議主治醫師加入對住院醫師治療決策的評論或指正意見',
    ],
    reasoning: {
      'SOAP格式完整性': 'S/O/A/P 結構完整，O 段含 BP/HR/RR/T/SpO2 及 ECG 比對；A 段三項診斷；P 段含藥物及追蹤計劃，整體結構可接受。',
      'POMR問題列表記錄': '三項問題有列出，但評估說明簡略（僅「appears compensated」、「partially controlled」），缺乏量化數據及清楚更新。',
      '病情描述完整性與邏輯性': '症狀改善有記錄（胸悶改善），但缺乏 troponin 趨勢完整量化及後續影像選擇依據的邏輯說明。',
      '主治醫師親自書寫': '病歷書寫詳盡程度適中，藥物劑量正確，顯示具有臨床經驗的醫師書寫，整體品質可接受。',
      '向家屬說明與衛教記錄': '「Discharge today if no further events」含出院說明，但缺乏衛教內容細節及家屬是否理解的記錄。',
      '主治醫師病歷教學、指正或評論': '無任何教學評論或指正文字，對住院醫師的指導機會未被記錄。',
    },
    note: NOTE_FAIR2,
  },
  {
    id: 'PN-20260605-003', chartNo: 'C345678901', name: '李○○', age: 72, gender: '男',
    physician: '林○○ 醫師', noteDate: '2026-06-05', diagnosis: 'ADHF + Chronic AF + CKD Stage 3b',
    overallScore: 4.8,
    scores: { 'SOAP格式完整性': 5, 'POMR問題列表記錄': 5, '病情描述完整性與邏輯性': 5, '主治醫師親自書寫': 5, '向家屬說明與衛教記錄': 5, '主治醫師病歷教學、指正或評論': 4 },
    issues: [
      'eGFR 未記錄（僅有 Cr 數值），Apixaban 劑量調整依據不夠完整',
      '主治醫師無正式書面教學評論',
    ],
    suggestions: [
      '建議補記 eGFR（如 CKD-EPI 計算值），作為劑量調整的完整紀錄依據',
      '建議主治醫師加入一句評論（如「利尿劑轉換時機掌握適當，符合 ADHF 管理指引」）',
    ],
    reasoning: {
      'SOAP格式完整性': 'S/O/A/P 四段完整且精細：S 含三項共病背景及症狀量化（NYHA II→I）；O 含六項生命徵象含體重趨勢；A 四項診斷有評估；P 含具體日期與計劃。',
      'POMR問題列表記錄': '四項問題均有完整記錄及當日更新（BNP 趨勢、AF 速率、CKD 腎功能、HTN BP 說明），持續更新符合最高標準。',
      '病情描述完整性與邏輯性': '體液移除量化（4.7 kg）、BNP 改善趨勢（3200→850）、水腫程度變化（3+→trace）均有量化，邏輯嚴謹。',
      '主治醫師親自書寫': '病歷內容精細，藥物劑量調整有依據說明（Apixaban 依 CHA2DS2-VASc + CKD criteria），顯示資深主治醫師親自書寫。',
      '向家屬說明與衛教記錄': '末段明確記錄衛教內容（每日體重、+2kg/2天警示、液體限制 1.5L/天、低鈉飲食），衛教完整且具體。',
      '主治醫師病歷教學、指正或評論': '臨床推理細膩，具有高度教學價值（Apixaban 劑量選擇、利尿劑轉換時機），但無正式教學評論文字。',
    },
    note: NOTE_GOOD2,
  },
  {
    id: 'PN-20260605-004', chartNo: 'D456789012', name: '吳○○', age: 63, gender: '女',
    physician: '張○○ 醫師', noteDate: '2026-06-05', diagnosis: 'Takotsubo Cardiomyopathy',
    overallScore: 3.2,
    scores: { 'SOAP格式完整性': 4, 'POMR問題列表記錄': 3, '病情描述完整性與邏輯性': 4, '主治醫師親自書寫': 4, '向家屬說明與衛教記錄': 2, '主治醫師病歷教學、指正或評論': 2 },
    issues: [
      'POMR 問題列表更新不足，精神科會診結果未在 A 段記錄',
      '無家屬說明及衛教記錄（Takotsubo 為壓力相關疾病，家屬教育尤其重要）',
      '無主治醫師教學評論（此為少見病例，應有教學記錄）',
    ],
    suggestions: [
      '精神科會診意見應於當日病歷摘要記錄（如「精神科建議：…」）',
      '向家屬說明應記錄：疾病說明、壓力管理重要性、LVEF 恢復預後，及家屬反應',
      '主治醫師應加入對 Takotsubo 管理的教學評論，此為高教學價值病例',
    ],
    reasoning: {
      'SOAP格式完整性': 'S/O/A/P 四段均有，O 段含生命徵象及 Echo 比較數據；A 段三項診斷；P 段含藥物及追蹤計劃，整體結構完整。',
      'POMR問題列表記錄': '三項問題有列出，但精神科會診結果未在 A 段更新，問題列表更新不足，LVEF 基礎值（25%）測量日期亦不明確。',
      '病情描述完整性與邏輯性': 'Echo 改善（25%→40%）記錄清楚，症狀改善有描述，壓力誘發因素已說明，邏輯連結合理，品質中等偏上。',
      '主治醫師親自書寫': '藥物選擇（避免 catecholamine）及追蹤計劃顯示具有臨床經驗，書寫詳盡程度中等。',
      '向家屬說明與衛教記錄': '病歷中無任何家屬說明或衛教記錄，對於 Takotsubo 這類壓力相關疾病，家屬教育是關鍵環節。',
      '主治醫師病歷教學、指正或評論': '無任何教學評論或指正文字；此為少見病例，主治醫師應有明確的教學記錄。',
    },
    note: NOTE_FAIR4,
  },
  {
    id: 'PN-20260606-005', chartNo: 'E567890123', name: '黃○○', age: 58, gender: '男',
    physician: '陳○○ 醫師', noteDate: '2026-06-06', diagnosis: 'New Onset AF',
    overallScore: 3.0,
    scores: { 'SOAP格式完整性': 4, 'POMR問題列表記錄': 3, '病情描述完整性與邏輯性': 3, '主治醫師親自書寫': 3, '向家屬說明與衛教記錄': 3, '主治醫師病歷教學、指正或評論': 2 },
    issues: [
      'SpO2 及體重未記錄（新發 AF 需評估液體狀態）',
      'NOAC 品項及劑量未明確記載',
      '待辦檢查（TSH、Echo）無預計完成時間',
    ],
    suggestions: [
      '補記 SpO2 及體重；肺部應明確記錄是否有 rales（排除 AF 伴發心衰竭）',
      '抗凝血劑應記錄品名及劑量（如 Apixaban 5mg BID），並說明 CHA2DS2-VASc 計算過程（= 2）',
      '待辦檢查設定預計取得結果時間，並於後續 Note 追蹤',
    ],
    reasoning: {
      'SOAP格式完整性': 'S/O/A/P 結構完整，但 O 段缺少 SpO2 及體重記錄；A 段三項診斷有評估；P 段含藥物及後續計劃，整體可接受。',
      'POMR問題列表記錄': '三項問題有列出，但更新說明不足（「rate-controlled」缺乏具體數值；「Rule out secondary causes」尚未結案）。',
      '病情描述完整性與邏輯性': '心悸改善有記錄，速率控制說明有提及，但 AF 成因排除邏輯及 CHA2DS2-VASc 計算過程未完整呈現。',
      '主治醫師親自書寫': '抗凝血劑選擇方向正確（NOAC），但藥物品項缺失；速率控制目標不明確，書寫完整度不足。',
      '向家屬說明與衛教記錄': '有科間協作記錄（hematology and cardiology aware），但缺乏向家屬說明 AF 疾病本質及抗凝血劑衛教的正式記錄。',
      '主治醫師病歷教學、指正或評論': '無任何教學評論或指正文字，對住院醫師的 AF 管理決策未有書面回饋。',
    },
    note: NOTE_FAIR3,
  },
  {
    id: 'PN-20260607-006', chartNo: 'F678901234', name: '鄭○○', age: 74, gender: '男',
    physician: '李○○ 醫師', noteDate: '2026-06-07', diagnosis: 'Acute STEMI POD#4',
    overallScore: 2.0,
    scores: { 'SOAP格式完整性': 3, 'POMR問題列表記錄': 3, '病情描述完整性與邏輯性': 2, '主治醫師親自書寫': 2, '向家屬說明與衛教記錄': 1, '主治醫師病歷教學、指正或評論': 1 },
    issues: [
      'S 段僅記錄「Feeling better today」，缺乏具體症狀量化',
      '各診斷均無評估說明，治療計劃僅「Continue current medications」',
      '未列具體藥名及劑量（DAPT 資訊缺失，有安全疑慮）',
      '無家屬說明及衛教記錄',
      '無主治醫師指正或評論',
    ],
    suggestions: [
      '主訴應明確描述症狀性質、程度（如「exertional dyspnea 改善，可走平路但上樓梯仍喘」）',
      '每項診斷應有評估說明（如「STEMI POD#4, hemodynamically stable, no recurrent ischemia」）',
      '治療計劃必須列出所有藥物品名及劑量，DAPT 不可省略',
      '應記錄向家屬說明 DAPT 重要性及不可擅自停藥的衛教內容',
      '主治醫師應記錄對此病歷的評論或指正，確保品質達標',
    ],
    reasoning: {
      'SOAP格式完整性': 'S/O/A/P 結構存在，但 S 段資訊極少（「Feeling better today」不足以描述 STEMI POD#4 狀態）；O 段 BP/HR/RR/SpO2 有值；A 段有診斷列表但無說明；P 段僅一行。',
      'POMR問題列表記錄': '四項問題有列出（STEMI、HFrEF、HTN、DM），但每項均缺乏當日評估說明，問題列表有名無實。',
      '病情描述完整性與邏輯性': '病情描述僅有表面資訊，缺乏症狀量化、趨勢說明及診斷邏輯連結；crackles 記錄但無臨床解釋。',
      '主治醫師親自書寫': '書寫深度明顯不足，藥物計劃未詳列，難以確認主治醫師親自評閱此病歷。',
      '向家屬說明與衛教記錄': '無任何家屬說明或衛教記錄；STEMI 術後 DAPT 衛教為必要安全教育，此欄完全空白。',
      '主治醫師病歷教學、指正或評論': '無任何教學評論或指正文字，STEMI 管理的關鍵決策點未被指導。',
    },
    note: NOTE_FAIR,
  },
  {
    id: 'PN-20260608-007', chartNo: 'G789012345', name: '許○○', age: 68, gender: '女',
    physician: '陳○○ 醫師', noteDate: '2026-06-08', diagnosis: 'CHF Exacerbation + AF + CKD',
    overallScore: 1.2,
    scores: { 'SOAP格式完整性': 2, 'POMR問題列表記錄': 1, '病情描述完整性與邏輯性': 1, '主治醫師親自書寫': 2, '向家屬說明與衛教記錄': 1, '主治醫師病歷教學、指正或評論': 0 },
    issues: [
      '生命徵象僅記錄「Vitals taken」，無任何數值（CHF 患者體重是關鍵監測）',
      '身體檢查僅記錄「Auscultation done」，無任何臨床發現',
      '三項診斷均無評估說明',
      '利尿劑「Adjust as needed」未說明調整標準及具體藥名劑量',
      '完全無追蹤計劃、無家屬說明、無教學記錄',
    ],
    suggestions: [
      '立即補記完整生命徵象，尤其體重（CHF 患者每日體重是液體管理核心指標）',
      '身體檢查至少應記錄：心律（AF 是否控制）、肺部（crackles 範圍）、四肢水腫程度',
      '每項診斷應有評估句（如「CHF — 利尿治療第3天，尿量 2500cc/24h，體重下降 X kg」）',
      '利尿劑調整應有明確標準（尿量目標、體重目標）及具體藥名劑量',
      '制定具體出院計劃：目標乾體重、HF 門診追蹤日期；補記向家屬說明內容',
    ],
    reasoning: {
      'SOAP格式完整性': 'S/O/A/P 標籤存在，但各段內容接近空白（S 僅一句主訴、O 無數值、A 無評估、P 無具體藥物），使用 SOAP 但缺乏內容，僅達「使用SOAP但缺S/O/A/P」等級。',
      'POMR問題列表記錄': '三項問題有名稱（CHF、AF、CKD），但完全沒有評估說明或更新，問題列表形同虛設。',
      '病情描述完整性與邏輯性': '「SOB improved slightly」幾乎是病情描述的全部內容，無量化、無趨勢、無邏輯連結，嚴重不足。',
      '主治醫師親自書寫': '書寫內容過於簡略，難以判斷是否為主治醫師本人書寫，品質未達住院醫師最低標準。',
      '向家屬說明與衛教記錄': '無任何家屬說明或衛教記錄；CHF 患者的每日體重自我監測衛教為必要項目。',
      '主治醫師病歷教學、指正或評論': '完全無教學評論或指正，不符合住院病歷教學功能的基本要求。',
    },
    note: NOTE_POOR2,
  },
  {
    id: 'PN-20260609-008', chartNo: 'H890123456', name: '蔡○○', age: 61, gender: '男',
    physician: '李○○ 醫師', noteDate: '2026-06-09', diagnosis: 'ACS - Resolving',
    overallScore: 0.7,
    scores: { 'SOAP格式完整性': 1, 'POMR問題列表記錄': 1, '病情描述完整性與邏輯性': 1, '主治醫師親自書寫': 1, '向家屬說明與衛教記錄': 0, '主治醫師病歷教學、指正或評論': 0 },
    issues: [
      '主訴僅「chest pain resolved. better today」，無症狀評估',
      '生命徵象僅「stable vitals」，無任何實際數值',
      '身體檢查完全缺失',
      '診斷「ACS-improving」缺乏評估說明及急性期定義',
      '治療計劃僅「continue treatment」，無任何具體藥物資訊',
      '無家屬說明、無衛教記錄、無教學評論',
    ],
    suggestions: [
      '「stable vitals」不構成有效的生命徵象記錄，必須記錄實際數值',
      '至少應記錄 CV 和 Resp 的基本發現',
      '診斷應明確說明 ACS 類型（STEMI/NSTEMI/UA）、當前狀態及介入情況',
      '所有用藥必須逐一記錄品名和劑量（尤其 DAPT 不可省略）',
      '出院計劃應包含：具體日期、門診追蹤、DAPT 衛教記錄',
    ],
    reasoning: {
      'SOAP格式完整性': 'S/O/A/P 標籤存在但幾乎無內容，各段均為一行且資訊量極低，僅達「使用SOAP但缺S/O/A/P」最低等級。',
      'POMR問題列表記錄': '僅列「ACS - improving」一項，無其他診斷，無任何評估說明，問題列表幾乎空白。',
      '病情描述完整性與邏輯性': '「chest pain resolved, better today」資訊量極低，無法評估病程進展，病情描述不完整。',
      '主治醫師親自書寫': '書寫內容過少，甚至低於最低住院醫師標準，完全無法確認主治醫師的評閱與指導。',
      '向家屬說明與衛教記錄': '完全無家屬說明或衛教記錄，ACS 患者 DAPT 衛教及出院指導均付之闕如。',
      '主治醫師病歷教學、指正或評論': '完全無教學評論或指正文字，此份病歷的嚴重缺失需要主治醫師介入指正。',
    },
    note: NOTE_POOR3,
  },
  {
    id: 'PN-20260609-009', chartNo: 'I901234567', name: '林○○', age: 78, gender: '男',
    physician: '張○○ 醫師', noteDate: '2026-06-09', diagnosis: 'Hypertensive Heart Disease',
    overallScore: 1.2,
    scores: { 'SOAP格式完整性': 2, 'POMR問題列表記錄': 2, '病情描述完整性與邏輯性': 1, '主治醫師親自書寫': 1, '向家屬說明與衛教記錄': 1, '主治醫師病歷教學、指正或評論': 0 },
    issues: [
      '主訴「patient OK」完全不構成症狀記錄',
      '「Heart sounds checked」是操作記錄而非臨床發現，無評估價值',
      '診斷「other conditions stable」過於模糊，無具體診斷內容',
      '降壓藥調整未說明調整方向（加藥？換藥？劑量？）',
      '「Monitor」不是追蹤計劃，無具體安排',
    ],
    suggestions: [
      '主訴應記錄病患自述症狀（胸痛、喘、水腫等）的有無及程度',
      '心臟評估應記錄心率、心律、有無雜音、有無 S3/S4',
      '明確列出所有當前診斷並各提供評估說明',
      '藥物調整應記錄具體內容（如「Amlodipine 5mg → 10mg」）及理由',
      '追蹤計劃應包含：門診追蹤日期、BP 監測目標、需回診的警示症狀',
    ],
    reasoning: {
      'SOAP格式完整性': 'S/O/A/P 結構存在，但各段內容嚴重不足（S 一句、O 兩行、A 兩行無評估、P 兩行無具體藥物），勉強達「使用SOAP但缺S/O/A/P」等級。',
      'POMR問題列表記錄': '列出「Hypertensive heart disease」及「Other conditions」，但無法確認其他問題為何，亦無評估更新，列表不完整。',
      '病情描述完整性與邏輯性': '「patient OK」和「conditions stable」完全不構成病情描述，內容混亂且無邏輯，嚴重不足。',
      '主治醫師親自書寫': '書寫品質低於住院醫師最低標準，無法確認主治醫師的評閱，此欄得分極低。',
      '向家屬說明與衛教記錄': '無任何家屬說明或衛教記錄，高血壓患者的生活方式衛教及藥物依從性說明均缺失。',
      '主治醫師病歷教學、指正或評論': '完全無教學評論或指正，不符合住院病歷教學功能要求。',
    },
    note: NOTE_POOR4,
  },
  {
    id: 'PN-20260610-010', chartNo: 'J012345678', name: '方○○', age: 52, gender: '女',
    physician: '林○○ 醫師', noteDate: '2026-06-10', diagnosis: 'STEMI Anterior POD#6 (Recovery)',
    overallScore: 4.5,
    scores: { 'SOAP格式完整性': 5, 'POMR問題列表記錄': 4, '病情描述完整性與邏輯性': 5, '主治醫師親自書寫': 5, '向家屬說明與衛教記錄': 4, '主治醫師病歷教學、指正或評論': 4 },
    issues: [
      'POMR 問題列表未完全記錄所有問題（AKI 已改善但應有結案說明）',
      '向家屬說明記錄未標注家屬理解程度',
    ],
    suggestions: [
      '補記已改善問題的結案說明（如「AKI resolved, Cr returned to baseline」）',
      '衛教記錄應補充家屬反應（如「家屬理解並承諾配合 DAPT 用藥」）',
      '建議主治醫師加入正式的住院醫師指導記錄，本次病歷為優良示範',
    ],
    reasoning: {
      'SOAP格式完整性': 'S/O/A/P 四段完整，各段資訊豐富：S 含主訴與否認症狀；O 含六項生命徵象及 Labs；A 含多項診斷評估；P 含具體計劃及出院安排，達最高標準。',
      'POMR問題列表記錄': '問題列表大部分完整，各診斷有評估說明；AKI 已改善但缺乏正式結案說明，影響問題列表的完整追蹤。',
      '病情描述完整性與邏輯性': '症狀量化（exertional dyspnea 改善）、實驗室趨勢（TropT、Cr）均有對應說明，臨床推理完整精確。',
      '主治醫師親自書寫': '病歷內容詳盡，藥物選擇有指引依據（LDL < 55，ACC/AHA），顯示主治醫師親自書寫並審閱。',
      '向家屬說明與衛教記錄': '記錄 Patient educated 涵蓋警示症狀、藥物依從性、飲食及活動限制，衛教內容完整但未記錄家屬反應。',
      '主治醫師病歷教學、指正或評論': '臨床推理邏輯清楚，可視為隱性教學；有教學評論傾向但未以正式文字記錄，建議明確書寫。',
    },
    note: NOTE_GOOD,
  },
]

export const QUICK_CASES = [BATCH_CASES[0], BATCH_CASES[6], BATCH_CASES[4]]

export const RAG_KNOWLEDGE_BASE = [
  { name: '心臟內科 Progress Note 評分標準', type: '評分文件', items: 6, status: 'ready' },
  { name: 'ACC/AHA 心衰竭照護指引 2023', type: 'Clinical Guideline', items: 42, status: 'ready' },
  { name: 'ACC/AHA ACS 指引 2022', type: 'Clinical Guideline', items: 38, status: 'ready' },
  { name: '優良病歷範例庫（心臟內科）', type: '範例資料庫', items: 25, status: 'ready' },
  { name: '不良病歷範例庫（缺失類型）', type: '範例資料庫', items: 18, status: 'ready' },
]
