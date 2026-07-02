import './App.css'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import ApplicantsPage from './pages/ApplicantsPage'
import InterviewRoundsPage from './pages/InterviewRoundsPage'
import InterviewersPage from './pages/InterviewersPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/applicants" element={<ApplicantsPage />} />
        <Route path="/interviewers" element={<InterviewersPage />} />
        <Route path="/interview-rounds" element={<InterviewRoundsPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
