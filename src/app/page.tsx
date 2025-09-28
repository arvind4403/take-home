import CustomerDashboardRefactored from './components/CustomerDashboardRefactored';
import ErrorBoundary from './components/ErrorBoundary';

export default function Home() {
  return (
    <ErrorBoundary>
      <CustomerDashboardRefactored />
    </ErrorBoundary>
  );
}
