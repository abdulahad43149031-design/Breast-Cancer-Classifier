import React, { useState } from 'react';
import apiService from '../services/api';

// Realistic samples from the Breast Cancer dataset for quick testing
const SAMPLES = {
  malignant: {
    mean_radius: 17.99, mean_texture: 10.38, mean_perimeter: 122.8, mean_area: 1001.0, mean_smoothness: 0.1184,
    mean_compactness: 0.2776, mean_concavity: 0.3001, mean_concave_points: 0.1471, mean_symmetry: 0.2419, mean_fractal_dimension: 0.07871,
    radius_error: 1.095, texture_error: 0.9053, perimeter_error: 8.589, area_error: 153.4, smoothness_error: 0.006399,
    compactness_error: 0.04904, concavity_error: 0.05373, concave_points_error: 0.01587, symmetry_error: 0.03003, fractal_dimension_error: 0.006193,
    worst_radius: 25.38, worst_texture: 17.33, worst_perimeter: 184.6, worst_area: 2019.0, worst_smoothness: 0.1622,
    worst_compactness: 0.6656, worst_concavity: 0.7119, worst_concave_points: 0.2654, worst_symmetry: 0.4601, worst_fractal_dimension: 0.1189
  },
  benign: {
    mean_radius: 13.54, mean_texture: 14.36, mean_perimeter: 87.46, mean_area: 566.3, mean_smoothness: 0.09779,
    mean_compactness: 0.08129, mean_concavity: 0.06664, mean_concave_points: 0.04781, mean_symmetry: 0.1885, mean_fractal_dimension: 0.05766,
    radius_error: 0.2699, texture_error: 0.7886, perimeter_error: 2.058, area_error: 23.56, smoothness_error: 0.008462,
    compactness_error: 0.0146, concavity_error: 0.02387, concave_points_error: 0.01315, symmetry_error: 0.0198, fractal_dimension_error: 0.0023,
    worst_radius: 15.11, worst_texture: 19.26, worst_perimeter: 99.7, worst_area: 711.2, worst_smoothness: 0.144,
    worst_compactness: 0.1773, worst_concavity: 0.239, worst_concave_points: 0.1288, worst_symmetry: 0.2977, worst_fractal_dimension: 0.07259
  }
};

// Default form inputs (centered around dataset averages)
const INITIAL_STATE = {
  mean_radius: 14.127, mean_texture: 19.29, mean_perimeter: 91.969, mean_area: 654.889, mean_smoothness: 0.096,
  mean_compactness: 0.104, mean_concavity: 0.088, mean_concave_points: 0.048, mean_symmetry: 0.181, mean_fractal_dimension: 0.062,
  radius_error: 0.405, texture_error: 1.216, perimeter_error: 2.866, area_error: 40.337, smoothness_error: 0.007,
  compactness_error: 0.025, concavity_error: 0.031, concave_points_error: 0.011, symmetry_error: 0.02, fractal_dimension_error: 0.003,
  worst_radius: 16.269, worst_texture: 25.677, worst_perimeter: 107.261, worst_area: 880.583, worst_smoothness: 0.132,
  worst_compactness: 0.254, worst_concavity: 0.272, worst_concave_points: 0.114, worst_symmetry: 0.29, worst_fractal_dimension: 0.083
};

function Predict() {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [activeTab, setActiveTab] = useState('mean'); // mean, error, worst
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleInputChange = (key, val) => {
    setFormData(prev => ({
      ...prev,
      [key]: parseFloat(val) || 0
    }));
  };

  const loadSample = (type) => {
    setFormData(SAMPLES[type]);
    setResult(null);
    setError(null);
  };

  const handleReset = () => {
    setFormData(INITIAL_STATE);
    setResult(null);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await apiService.predict(formData);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred during prediction. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  // Groups of features to render in tabs
  const meanFields = [
    { key: 'mean_radius', label: 'Mean Radius', min: 5, max: 40, step: 0.01 },
    { key: 'mean_texture', label: 'Mean Texture', min: 5, max: 40, step: 0.01 },
    { key: 'mean_perimeter', label: 'Mean Perimeter', min: 40, max: 200, step: 0.1 },
    { key: 'mean_area', label: 'Mean Area', min: 100, max: 2500, step: 1.0 },
    { key: 'mean_smoothness', label: 'Mean Smoothness', min: 0.05, max: 0.2, step: 0.001 },
    { key: 'mean_compactness', label: 'Mean Compactness', min: 0.01, max: 0.4, step: 0.001 },
    { key: 'mean_concavity', label: 'Mean Concavity', min: 0.0, max: 0.5, step: 0.001 },
    { key: 'mean_concave_points', label: 'Mean Concave Points', min: 0.0, max: 0.25, step: 0.001 },
    { key: 'mean_symmetry', label: 'Mean Symmetry', min: 0.1, max: 0.35, step: 0.001 },
    { key: 'mean_fractal_dimension', label: 'Mean Fractal Dim', min: 0.03, max: 0.1, step: 0.001 }
  ];

  const errorFields = [
    { key: 'radius_error', label: 'Radius Error', min: 0.05, max: 4.0, step: 0.01 },
    { key: 'texture_error', label: 'Texture Error', min: 0.1, max: 5.0, step: 0.01 },
    { key: 'perimeter_error', label: 'Perimeter Error', min: 0.5, max: 25.0, step: 0.1 },
    { key: 'area_error', label: 'Area Error', min: 5, max: 600, step: 1.0 },
    { key: 'smoothness_error', label: 'Smoothness Error', min: 0.001, max: 0.04, step: 0.0001 },
    { key: 'compactness_error', label: 'Compactness Error', min: 0.002, max: 0.15, step: 0.0001 },
    { key: 'concavity_error', label: 'Concavity Error', min: 0.0, max: 0.4, step: 0.0001 },
    { key: 'concave_points_error', label: 'Concave Points Err', min: 0.0, max: 0.06, step: 0.0001 },
    { key: 'symmetry_error', label: 'Symmetry Error', min: 0.005, max: 0.08, step: 0.0001 },
    { key: 'fractal_dimension_error', label: 'Fractal Dim Error', min: 0.0005, max: 0.03, step: 0.0001 }
  ];

  const worstFields = [
    { key: 'worst_radius', label: 'Worst Radius', min: 5, max: 40, step: 0.01 },
    { key: 'worst_texture', label: 'Worst Texture', min: 5, max: 50, step: 0.01 },
    { key: 'worst_perimeter', label: 'Worst Perimeter', min: 40, max: 260, step: 0.1 },
    { key: 'worst_area', label: 'Worst Area', min: 100, max: 4500, step: 1.0 },
    { key: 'worst_smoothness', label: 'Worst Smoothness', min: 0.05, max: 0.25, step: 0.001 },
    { key: 'worst_compactness', label: 'Worst Compactness', min: 0.01, max: 1.1, step: 0.001 },
    { key: 'worst_concavity', label: 'Worst Concavity', min: 0.0, max: 1.3, step: 0.001 },
    { key: 'worst_concave_points', label: 'Worst Concave Pts', min: 0.0, max: 0.3, step: 0.001 },
    { key: 'worst_symmetry', label: 'Worst Symmetry', min: 0.1, max: 0.7, step: 0.001 },
    { key: 'worst_fractal_dimension', label: 'Worst Fractal Dim', min: 0.03, max: 0.2, step: 0.001 }
  ];

  const getActiveFields = () => {
    if (activeTab === 'mean') return meanFields;
    if (activeTab === 'error') return errorFields;
    return worstFields;
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Diagnostic Terminal</h1>
        <p className="page-subtitle">Submit clinical measurements to evaluate tumor classification probability.</p>
      </div>

      {error && (
        <div className="error-banner">
          <span style={{ fontSize: '1.25rem' }}>⚠️</span>
          <div>{error}</div>
        </div>
      )}

      {/* Control Buttons for Loading Quick Samples */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div className="button-group">
          <button className="btn btn-secondary" onClick={() => loadSample('malignant')} style={{ borderColor: 'rgba(244, 63, 94, 0.3)' }}>
            🧪 Load Patient A (Malignant)
          </button>
          <button className="btn btn-secondary" onClick={() => loadSample('benign')} style={{ borderColor: 'rgba(16, 185, 129, 0.3)' }}>
            🧪 Load Patient B (Benign)
          </button>
        </div>
        <button className="btn btn-secondary" onClick={handleReset}>
          🧹 Reset Form
        </button>
      </div>

      {/* Main Diagnostic Form */}
      <form onSubmit={handleSubmit} className="card">
        <div className="tabs-container">
          <div className="tabs-list">
            <button type="button" className={`tab-trigger ${activeTab === 'mean' ? 'active' : ''}`} onClick={() => setActiveTab('mean')}>
              📏 Mean Features
            </button>
            <button type="button" className={`tab-trigger ${activeTab === 'error' ? 'active' : ''}`} onClick={() => setActiveTab('error')}>
              📐 Standard Errors
            </button>
            <button type="button" className={`tab-trigger ${activeTab === 'worst' ? 'active' : ''}`} onClick={() => setActiveTab('worst')}>
              ⚠️ Worst (Largest) Values
            </button>
          </div>
        </div>

        <div className="tab-explanation" style={{
          padding: '12px 16px',
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          borderLeft: '4px solid var(--color-primary, #3b82f6)',
          marginBottom: '20px',
          borderRadius: '0 8px 8px 0',
          fontSize: '0.9rem',
          lineHeight: '1.4',
          color: 'rgba(255, 255, 255, 0.8)'
        }}>
          {activeTab === 'mean' && (
            <span><strong>Mean Features:</strong> The average measurements computed across all cell nuclei observed in the biopsy sample. This provides the baseline characteristics of the cells.</span>
          )}
          {activeTab === 'error' && (
            <span><strong>Standard Errors:</strong> The standard error of the mean (SE). This measures the statistical variation and measurement uncertainty. Larger standard errors indicate more cell-to-cell variability or measurement noise.</span>
          )}
          {activeTab === 'worst' && (
            <span><strong>Worst (Largest) Values:</strong> The average of the three largest cell nuclei measurements observed in the sample. This captures the most extreme cell abnormalities, which are critical indicators for detecting malignant tumors.</span>
          )}
        </div>

        <div className="feature-input-grid">
          {getActiveFields().map(field => (
            <div className="form-group" key={field.key}>
              <label className="form-label" htmlFor={field.key}>
                {field.label}
              </label>
              <input
                type="number"
                id={field.key}
                className="form-input"
                min={field.min}
                max={field.max}
                step="any"
                value={formData[field.key]}
                onChange={(e) => handleInputChange(field.key, e.target.value)}
                required
              />
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <>
                <div className="spinner"></div> Running Inference...
              </>
            ) : (
              '⚡ Execute Prediction Model'
            )}
          </button>
        </div>
      </form>

      {/* Prediction Results Block */}
      {result && (
        <div className={`result-card ${result.class_name.toLowerCase()}`}>
          <h2 style={{ fontSize: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(255, 255, 255, 0.6)', marginBottom: '8px' }}>
            Diagnostic Result
          </h2>
          <div className="result-badge">
            {result.class_name === 'Malignant' ? '🛑 Malignant Tumor Detected' : '✅ Benign Tumor Detected'}
          </div>
          <p style={{ color: 'var(--text-primary)', fontSize: '1.05rem', lineHeight: '1.5', maxWidth: '800px', marginBottom: '24px' }}>
            The Random Forest Classifier has evaluated the tumor measurements as{' '}
            <strong>{result.class_name.toUpperCase()}</strong> with a model confidence of{' '}
            <strong>{(result.confidence * 100).toFixed(2)}%</strong>.
          </p>

          <h4 style={{ marginBottom: '12px', fontSize: '0.95rem', color: 'rgba(255,255,255,0.7)' }}>Class Probability Distribution</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '4px' }}>
                <span>Malignant (Class 0)</span>
                <span>{(result.probabilities.Malignant * 100).toFixed(1)}%</span>
              </div>
              <div className="confidence-bar-container">
                <div 
                  className="confidence-bar" 
                  style={{ 
                    width: `${result.probabilities.Malignant * 100}%`,
                    backgroundColor: 'var(--color-danger)'
                  }}
                ></div>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '4px' }}>
                <span>Benign (Class 1)</span>
                <span>{(result.probabilities.Benign * 100).toFixed(1)}%</span>
              </div>
              <div className="confidence-bar-container">
                <div 
                  className="confidence-bar" 
                  style={{ 
                    width: `${result.probabilities.Benign * 100}%`,
                    backgroundColor: 'var(--color-success)'
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Predict;
