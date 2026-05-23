import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useAuth, useTheme } from './context/AppContext.jsx';
import { ToastContainer } from './components/UI.jsx';
import { Sidebar, Topbar } from './components/Layout.jsx';
import { seedData } from './data.js';

import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Enquiry from './pages/Enquiry.jsx';
import Proposal from './pages/Proposal.jsx';
import WorkOrder from './pages/WorkOrder.jsx';
import Scope from './pages/Scope.jsx';
import BOQ from './pages/BOQ.jsx';
import Task from './pages/Task.jsx';
import Progress from './pages/Progress.jsx';
import Payment from './pages/Payment.jsx';
import QC from './pages/QC.jsx';
import Approval from './pages/Approval.jsx';
import ScopeChange from './pages/ScopeChange.jsx';
import Handover from './pages/Handover.jsx';
import Warranty from './pages/Warranty.jsx';
import Complaint from './pages/Complaint.jsx';
import Closure from './pages/Closure.jsx';
import Reports from './pages/Reports.jsx';
import { UsersPage, ClientsPage, VendorsPage, NotificationsPage, SettingsPage } from './pages/Masters.jsx';

seedData();

function AppLayout() {
  const { user } = useAuth();
  const { sidebarOpen } = useTheme();

  useEffect(() => {
    const updateTableLabels = () => {
      document.querySelectorAll('table').forEach(table => {
        const headers = Array.from(table.querySelectorAll('thead th')).map(th => th.textContent.trim());
        table.querySelectorAll('tbody tr').forEach(tr => {
          tr.querySelectorAll('td').forEach((td, index) => {
            if (headers[index] && !td.getAttribute('data-label')) {
              td.setAttribute('data-label', headers[index]);
            }
          });
        });
      });
    };
    updateTableLabels();
    const observer = new MutationObserver(updateTableLabels);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  if (!user) return <Login />;

  return (
    <div className="layout">
      <Sidebar />
      <div className={`main${sidebarOpen ? '' : ' full'}`}>
        <Topbar />
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/enquiry" element={<Enquiry />} />
            <Route path="/proposal" element={<Proposal />} />
            <Route path="/workorder" element={<WorkOrder />} />
            <Route path="/scope" element={<Scope />} />
            <Route path="/boq" element={<BOQ />} />
            <Route path="/task" element={<Task />} />
            <Route path="/progress" element={<Progress />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/qc" element={<QC />} />
            <Route path="/approval" element={<Approval />} />
            <Route path="/scopechange" element={<ScopeChange />} />
            <Route path="/handover" element={<Handover />} />
            <Route path="/warranty" element={<Warranty />} />
            <Route path="/complaint" element={<Complaint />} />
            <Route path="/closure" element={<Closure />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/clients" element={<ClientsPage />} />
            <Route path="/vendors" element={<VendorsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <ToastContainer />
        <AppLayout />
      </AppProvider>
    </BrowserRouter>
  );
}
