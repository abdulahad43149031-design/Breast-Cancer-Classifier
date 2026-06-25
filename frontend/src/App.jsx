import React, { useState } from 'react';
import Home from './pages/Home';
import Predict from './pages/Predict';
import Evaluation from './pages/Evaluation';

function App() {
  const [activeTab, setActiveTab] = useState('home');

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Home onNavigate={setActiveTab} />;
      case 'predict':
        return <Predict />;
      case 'evaluation':
        return <Evaluation />;
      default:
        return <Home onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="app-container">
      {/* Fixed Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: 'white', fontSize: '1.1rem' }}>
            &alpha;
          </div>
          <span className="sidebar-logo">Antigravity ML</span>
        </div>
        
        <nav className="sidebar-nav">
          <div 
            className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => setActiveTab('home')}
          >
            <span style={{ fontSize: '1.2rem' }}>🏠</span> Dashboard
          </div>
          <div 
            className={`nav-item ${activeTab === 'predict' ? 'active' : ''}`}
            onClick={() => setActiveTab('predict')}
          >
            <span style={{ fontSize: '1.2rem' }}>⚡</span> Diagnostic Form
          </div>
          <div 
            className={`nav-item ${activeTab === 'evaluation' ? 'active' : ''}`}
            onClick={() => setActiveTab('evaluation')}
          >
            <span style={{ fontSize: '1.2rem' }}>📊</span> Performance
          </div>
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div>Pipeline: RF-Classifier</div>
            <div>React v18 + FastAPI</div>
          </div>
        </div>
      </aside>

      {/* Main Content Pane */}
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
