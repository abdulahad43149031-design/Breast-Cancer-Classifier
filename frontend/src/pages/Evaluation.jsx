import React, { useState, useEffect } from 'react';
import apiService from '../services/api';

function Evaluation() {
  const [metrics, setMetrics] = useState(null);
  const [report, setReport] = useState('');
  const [loading, setLoading] = useState(true);
  const [retraining, setRetraining] = useState(false);
  const [error, setError] = useState(null);
  // Timestamp used for cache-busting of generated images
  const [cacheBuster, setCacheBuster] = useState(Date.now());

  const fetchData = async () => {
    try {
      setError(null);
      const [metricsData, reportData] = await Promise.all([
        apiService.getMetrics(),
        apiService.getClassificationReport()
      ]);
      setMetrics(metricsData);
      setReport(reportData);
    } catch (err) {
      setError('Failed to fetch evaluation metrics or plots. Has the model been trained?');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRetrain = async () => {
    setRetraining(true);
    setError(null);
    try {
      const data = await apiService.retrainModel();
      setMetrics(data.metrics);
      // Reload classification report text
      const reportData = await apiService.getClassificationReport();
      setReport(reportData);
      // Update cache buster to force reload images
      setCacheBuster(Date.now());
    } catch (err) {
      setError(err.response?.data?.detail || 'Retraining failed. Check backend logs.');
    } finally {
      setRetraining(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" style={{ width: '40px', height: '40px' }}></div>
        <p>Loading model evaluation artifacts...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 className="page-title">Performance Diagnostics</h1>
          <p className="page-subtitle">Real-time model calibration, metrics, and visualization artifacts.</p>
        </div>
        <button 
          className="btn btn-danger" 
          onClick={handleRetrain} 
          disabled={retraining}
          style={{ boxShadow: '0 4px 12px rgba(244, 63, 94, 0.2)' }}
        >
          {retraining ? (
            <>
              <div className="spinner"></div> Retraining Pipeline...
            </>
          ) : (
            '🔄 Retrain & Calibrate Model'
          )}
        </button>
      </div>

      {error && (
        <div className="error-banner">
          <span style={{ fontSize: '1.25rem' }}>⚠️</span>
          <div>{error}</div>
        </div>
      )}

      {/* Numerical Metrics Cards Grid */}
      {metrics && (
        <div className="card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          <div className="card" style={{ padding: '20px', borderBottom: '3px solid var(--color-primary)' }}>
            <div className="metric-value">{(metrics.accuracy * 100).toFixed(1)}%</div>
            <div className="metric-label">Accuracy</div>
          </div>
          <div className="card" style={{ padding: '20px', borderBottom: '3px solid var(--color-success)' }}>
            <div className="metric-value">{(metrics.precision * 100).toFixed(1)}%</div>
            <div className="metric-label">Precision</div>
          </div>
          <div className="card" style={{ padding: '20px', borderBottom: '3px solid var(--color-secondary)' }}>
            <div className="metric-value">{(metrics.recall * 100).toFixed(1)}%</div>
            <div className="metric-label">Recall</div>
          </div>
          <div className="card" style={{ padding: '20px', borderBottom: '3px solid var(--color-warning)' }}>
            <div className="metric-value">{(metrics.f1_score * 100).toFixed(1)}%</div>
            <div className="metric-label">F1-Score</div>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <h3 style={{ marginBottom: '20px', fontSize: '1.4rem' }}>Evaluation Visualizations</h3>
      <div className="plots-grid">
        <div className="card plot-card">
          <div className="card-title">📉 Receiver Operating Characteristic (ROC)</div>
          <div className="plot-image-wrapper">
            <img 
              src={`${apiService.getRocCurveUrl()}?t=${cacheBuster}`} 
              alt="ROC Curve" 
              className="plot-image"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentNode.innerHTML = '<div style="color: var(--text-muted)">Plot loading or unavailable</div>';
              }}
            />
          </div>
        </div>

        <div className="card plot-card">
          <div className="card-title">📋 Confusion Matrix</div>
          <div className="plot-image-wrapper">
            <img 
              src={`${apiService.getConfusionMatrixUrl()}?t=${cacheBuster}`} 
              alt="Confusion Matrix" 
              className="plot-image"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentNode.innerHTML = '<div style="color: var(--text-muted)">Plot loading or unavailable</div>';
              }}
            />
          </div>
        </div>
      </div>

      {/* Feature Importance plot - wider layout */}
      <div className="card" style={{ marginBottom: '32px' }}>
        <div className="card-title">🔥 Feature Importance (Random Forest Gini Impurity)</div>
        <div className="plot-image-wrapper feature-importance" style={{ aspectRatio: 'auto', minHeight: '300px', maxHeight: '450px' }}>
          <img 
            src={`${apiService.getFeatureImportanceUrl()}?t=${cacheBuster}`} 
            alt="Feature Importance" 
            className="plot-image"
            style={{ maxHeight: '100%' }}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentNode.innerHTML = '<div style="color: var(--text-muted)">Plot loading or unavailable</div>';
            }}
          />
        </div>
      </div>

      {/* Text Classification Report */}
      <div className="card">
        <div className="card-title">📝 Detailed Classification Report</div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
          Below is the raw classification report generated by scikit-learn on the stratified 20% validation split.
        </p>
        <pre className="report-block">{report}</pre>
      </div>
    </div>
  );
}

export default Evaluation;
