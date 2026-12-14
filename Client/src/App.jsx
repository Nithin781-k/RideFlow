import { useEffect, useState } from 'react';
import { API_BASE_URL, getHealthStatus } from './services/api';
import './App.css';

function App() {
  const [state, setState] = useState({
    loading: true,
    data: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    getHealthStatus(controller.signal)
      .then((data) => {
        setState({ loading: false, data, error: null });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({
          loading: false,
          data: null,
          error: error.message || 'Unable to reach backend server',
        });
      });

    return () => controller.abort();
  }, []);

  const handleRetry = async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const data = await getHealthStatus();
      setState({ loading: false, data, error: null });
    } catch (error) {
      setState({
        loading: false,
        data: null,
        error: error.message || 'Unable to reach backend server',
      });
    }
  };

  const isConnected = Boolean(state.data?.success);

  return (
    <main className="health-page">
      <section className="health-card" aria-live="polite">
        <span className="eyebrow">RideFlow • Phase 2 Integration</span>
        <h1>System Connection Status</h1>
        <p className="subtitle">
          Frontend API Base URL: <code>{API_BASE_URL}</code>
        </p>

        {state.loading && (
          <div className="status-box status-loading">
            <strong>Checking backend connection...</strong>
            <span>Calling GET /api/health</span>
          </div>
        )}

        {!state.loading && isConnected && (
          <div className="status-box status-ok">
            <strong>Connected to RideFlow Backend</strong>
            <dl className="status-details">
              <div>
                <dt>Message</dt>
                <dd>{state.data.message}</dd>
              </div>
              <div>
                <dt>Server Status</dt>
                <dd>{state.data.status}</dd>
              </div>
              <div>
                <dt>Database</dt>
                <dd>{state.data.database}</dd>
              </div>
              <div>
                <dt>Checked At</dt>
                <dd>{new Date(state.data.timestamp).toLocaleTimeString()}</dd>
              </div>
            </dl>
          </div>
        )}

        {!state.loading && state.error && (
          <div className="status-box status-error">
            <strong>Backend Connection Failed</strong>
            <p>{state.error}</p>
            <span className="hint">
              Make sure Server/.env has your MONGO_URI and the backend is running on port 5000.
            </span>
          </div>
        )}

        <button
          type="button"
          className="retry-button"
          onClick={handleRetry}
          disabled={state.loading}
        >
          {state.loading ? 'Checking...' : 'Re-check Connection'}
        </button>
      </section>
    </main>
  );
}

export default App;
