
import React, { useState, useEffect } from 'react';
import { useStorage } from './hooks/useStorage';
import { BaseID } from './types';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Units from './components/Units';
import Tenants from './components/Tenants';
import Contracts from './components/Contracts';
import Invoices from './components/Invoices';
import Maintenance from './components/Maintenance';
import SettingsView from './components/SettingsView';

const App: React.FC = () => {
  const [currentBase, setCurrentBase] = useState<BaseID | null>(() => {
    return sessionStorage.getItem('huapp_base') as BaseID | null;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const storage = useStorage();

  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const rect = target.getBoundingClientRect();
      const elAtPoint = document.elementFromPoint(e.clientX, e.clientY);
      
      console.log('--- GLOBAL_CLICK_CAPTURE ---');
      console.log('Target:', target.tagName, target.className);
      console.log('Coords:', e.clientX, e.clientY);
      console.log('ElementAtPoint:', elAtPoint?.tagName, elAtPoint?.className);
      
      if (target.closest('button')) {
        console.log('Button Click Detected:', target.closest('button')?.innerText || 'Icon Button');
      }
    };

    window.addEventListener('click', handleGlobalClick, true);
    return () => window.removeEventListener('click', handleGlobalClick, true);
  }, []);

  const handleLogin = (base: BaseID) => {
    sessionStorage.setItem('huapp_base', base);
    setCurrentBase(base);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('huapp_base');
    setCurrentBase(null);
  };

  if (!currentBase) {
    return <Login onLogin={handleLogin} />;
  }

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard baseId={currentBase} storage={storage} setActiveTab={setActiveTab} />;
      case 'units': return <Units baseId={currentBase} storage={storage} />;
      case 'tenants': return <Tenants baseId={currentBase} storage={storage} />;
      case 'contracts': return <Contracts baseId={currentBase} storage={storage} />;
      case 'invoices': return <Invoices baseId={currentBase} storage={storage} />;
      case 'maintenance': return <Maintenance baseId={currentBase} storage={storage} />;
      case 'settings': return <SettingsView baseId={currentBase} storage={storage} />;
      default: return <Dashboard baseId={currentBase} storage={storage} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <Layout 
      currentBase={currentBase} 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      onLogout={handleLogout}
    >
      {renderTab()}
    </Layout>
  );
};

export default App;
