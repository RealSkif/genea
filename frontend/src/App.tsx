import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Dashboard from './pages/Dashboard';
import Overview from './pages/Overview';
import VillagesPage from './pages/VillagesPage';
import VillageDetailsPage from './pages/VillageDetailsPage';
import DocumentsPage from './pages/DocumentsPage';
import DocumentDetailsPage from './pages/DocumentDetailsPage';
import HouseholdsPage from './pages/HouseholdsPage';
import HouseholdDetailsPage from './pages/HouseholdDetailsPage';
import PeoplePage from './pages/PeoplePage';
import PersonDetailsPage from './pages/PersonDetailsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Dashboard />}>
              <Route index element={<Overview />} />
              <Route path="villages" element={<VillagesPage />} />
              <Route path="villages/:id" element={<VillageDetailsPage />} />
              <Route path="documents" element={<DocumentsPage />} />
              <Route path="documents/:id" element={<DocumentDetailsPage />} />
              <Route path="households" element={<HouseholdsPage />} />
              <Route path="households/:id" element={<HouseholdDetailsPage />} />
              <Route path="people" element={<PeoplePage />} />
              <Route path="people/:id" element={<PersonDetailsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
