import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { VotingProvider } from './context/VotingContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ElectionResultsPage } from './pages/ElectionResultsPage';
import { HelpReportsPage } from './pages/HelpReportsPage';
import { HomePage } from './pages/HomePage';
import { VoterDashboardPage } from './pages/VoterDashboardPage';
import { VoterLoginPage } from './pages/VoterLoginPage';
import { VoterRegistrationPage } from './pages/VoterRegistrationPage';

export default function App() {
  return (
    <ErrorBoundary>
      <VotingProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<VoterLoginPage />} />
            <Route path="/register" element={<VoterRegistrationPage />} />
            <Route path="/voter" element={<VoterDashboardPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/results" element={<ElectionResultsPage />} />
            <Route path="/help" element={<HelpReportsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </VotingProvider>
    </ErrorBoundary>
  );
}
