import { ErrorBoundary } from './components';
import { AppRouter } from './routes/AppRouter';

function App() {
  return (
    <ErrorBoundary>
      <AppRouter />
    </ErrorBoundary>
  );
}

export default App;
