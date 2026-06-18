import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import UploadPage from './pages/UploadPage'
import TasksPage from './pages/TasksPage'
import AnalysisPage from './pages/AnalysisPage'
import VariantsPage from './pages/VariantsPage'
import GenomeBrowserPage from './pages/GenomeBrowserPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Navigate to="/upload" replace />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="analysis/:taskId" element={<AnalysisPage />} />
        <Route path="variants/:taskId" element={<VariantsPage />} />
        <Route path="genome-browser/:taskId" element={<GenomeBrowserPage />} />
        <Route path="*" element={<Navigate to="/upload" replace />} />
      </Route>
    </Routes>
  )
}

export default App
