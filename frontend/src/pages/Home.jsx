import React, { useState, useEffect } from 'react';
import apiService from '../services/api';

function Home({ onNavigate }) {
  const [healthStatus, setHealthStatus] = useState({
    status: 'checking',
    message: 'Connecting to FastAPI server...',
    model_loaded: false,
    scaler_loaded: false,
  });

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const data = await apiService.checkHealth();
        setHealthStatus(data);
      } catch (err) {
        setHealthStatus({
          status: 'offline',
          message: 'Could not connect to the FastAPI backend server. Please make sure it is running.',
          model_loaded: false,
          scaler_loaded: false,
        });
      }
    };

    fetchHealth();
    // Poll health status every 15 seconds
    const interval = setInterval(fetchHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  const getStatusBadgeClass = (status) => {
    if (status === 'healthy') return 'api-status healthy';
    if (status === 'degraded') return 'api-status degraded';
    return 'api-status offline';
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Intelligence Center</h1>
        <p className="page-subtitle">Full-Stack Machine Learning tumor diagnostics interface.</p>
      </div>

      {/* API Connection Banner */}
      <div className="card" style={{ marginBottom: '32px', borderLeft: '4px solid var(--color-primary)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h3 style={{ marginBottom: '4px' }}>System Connectivity</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{healthStatus.message}</p>
          </div>
          <div className={getStatusBadgeClass(healthStatus.status)}>
            <div className="pulse-dot"></div>
            {healthStatus.status.toUpperCase()}
          </div>
        </div>
      </div>

      {/* Grid of Key Concepts */}
      <div className="card-grid">
        <div className="card">
          <div className="card-title">
            <span style={{ color: 'var(--color-primary)', fontSize: '1.5rem' }}>📊</span>
            Dataset Insights
          </div>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.95rem', marginBottom: '16px' }}>
            We utilize the classic <strong>Breast Cancer Wisconsin (Diagnostic)</strong> dataset. It contains clinical characteristics of tumor nuclei computed from digitized images of fine needle aspirates (FNA).
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ backgroundColor: 'rgba(255,255,255,0.04)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem' }}>569 Samples</span>
            <span style={{ backgroundColor: 'rgba(255,255,255,0.04)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem' }}>30 Numeric Features</span>
            <span style={{ backgroundColor: 'rgba(255,255,255,0.04)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem' }}>Binary Classification</span>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <span style={{ color: 'var(--color-secondary)', fontSize: '1.5rem' }}>🧠</span>
            Diagnostic Model
          </div>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.95rem', marginBottom: '16px' }}>
            A robust <strong>Random Forest Classifier</strong> ensemble model is trained on the preprocessed features. It creates a forest of decision trees and combines their outputs to make a highly reliable prediction.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <span style={{ backgroundColor: 'rgba(255,255,255,0.04)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem' }}>Standard Scaler</span>
            <span style={{ backgroundColor: 'rgba(255,255,255,0.04)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem' }}>100 Estimators</span>
            <span style={{ backgroundColor: 'rgba(255,255,255,0.04)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem' }}>Stratified Split</span>
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <span style={{ color: 'var(--color-success)', fontSize: '1.5rem' }}>🔌</span>
            Full-Stack API Link
          </div>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.95rem', marginBottom: '16px' }}>
            This system runs on a reactive pipeline. The React client speaks JSON to a Python FastAPI backend hosted with Uvicorn. Data is serialized and scaled on-the-fly, returning inference results in milliseconds.
          </p>
          <button className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: '0.85rem' }} onClick={() => onNavigate('predict')}>
            Try Inference &rarr;
          </button>
        </div>
      </div>

      {/* Explanatory Walkthrough */}
      <div className="card" style={{ background: 'linear-gradient(135deg, rgba(22, 28, 45, 0.7) 0%, rgba(17, 24, 39, 0.7) 100%)' }}>
        <h2 style={{ marginBottom: '20px', fontSize: '1.5rem', background: 'linear-gradient(to right, #ffffff, #9ca3af)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>How the Pipeline Works</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--color-primary)', minWidth: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyHeight: 'center', justifyContent: 'center', fontWeight: 'bold' }}>1</div>
            <div>
              <h4 style={{ marginBottom: '4px' }}>Web Interface (React)</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.5' }}>The user enters clinical feature measurements in the diagnostic form. These are grouped into logical physiological divisions (mean values, error values, worst outcomes).</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)', color: 'var(--color-secondary)', minWidth: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyHeight: 'center', justifyContent: 'center', fontWeight: 'bold' }}>2</div>
            <div>
              <h4 style={{ marginBottom: '4px' }}>REST Request (Axios)</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.5' }}>Axios translates form inputs into a structured JSON payload, performing cross-origin requests to the FastAPI server's `/predict` endpoint.</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)', minWidth: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyHeight: 'center', justifyContent: 'center', fontWeight: 'bold' }}>3</div>
            <div>
              <h4 style={{ marginBottom: '4px' }}>Inference & Scaling (FastAPI + scikit-learn)</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.5' }}>FastAPI validates the inputs using a Pydantic schema. The scaler scales the inputs according to the training mean and variance, and the Random Forest model calculates prediction classes and probabilities.</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ backgroundColor: 'rgba(244, 63, 94, 0.1)', color: 'var(--color-danger)', minWidth: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyHeight: 'center', justifyContent: 'center', fontWeight: 'bold' }}>4</div>
            <div>
              <h4 style={{ marginBottom: '4px' }}>Dynamic Dashboard Visualization</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: '1.5' }}>The frontend processes the returned data, highlighting classes (Malignant in Rose, Benign in Emerald), plotting probability gauges, and updating evaluation charts.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
