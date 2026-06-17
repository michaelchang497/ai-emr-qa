import { useState } from 'react'
import ScheduleScreen from './components/ScheduleScreen'
import ProcessingScreen from './components/ProcessingScreen'
import ExpertReviewScreen from './components/ExpertReviewScreen'
import ModelValidationScreen from './components/ModelValidationScreen'
import './index.css'

export default function App() {
  const [screen, setScreen] = useState('schedule')
  const [runMode, setRunMode] = useState(null)
  const [runCases, setRunCases] = useState([])
  const [expertCases, setExpertCases] = useState([])

  function handleStart(mode, cases) {
    setRunMode(mode)
    setRunCases(cases)
    setScreen('processing')
  }

  function handleExpertReview(cases) {
    setExpertCases(cases)
    setScreen('expert-review')
  }

  if (screen === 'processing') {
    return (
      <ProcessingScreen
        mode={runMode}
        cases={runCases}
        onBack={() => setScreen('schedule')}
        onImport={handleExpertReview}
      />
    )
  }

  if (screen === 'expert-review') {
    return (
      <ExpertReviewScreen
        cases={expertCases}
        onBack={() => setScreen('processing')}
        onHome={() => setScreen('schedule')}
      />
    )
  }

  if (screen === 'validation') {
    return <ModelValidationScreen onBack={() => setScreen('schedule')} />
  }

  return <ScheduleScreen onStart={handleStart} onValidate={() => setScreen('validation')} />
}
