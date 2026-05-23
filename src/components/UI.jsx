import React, { useState, useEffect, useRef } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

// ===== Toast =====
let toastFn = null;
export const toast = {
  success: (msg) => toastFn?.('success', msg),
  error: (msg) => toastFn?.('error', msg),
  warning: (msg) => toastFn?.('warning', msg),
  info: (msg) => toastFn?.('info', msg),
};

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);
  useEffect(() => {
    toastFn = (type, message) => {
      const id = Date.now();
      setToasts(t => [...t, { id, type, message }]);
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
    };
    return () => { toastFn = null; };
  }, []);

  const icons = { success: CheckCircle, error: AlertCircle, warning: AlertTriangle, info: Info };
  const colors = { success: '#10b981', error: '#ef4444', warning: '#f59e0b', info: '#06b6d4' };

  return (
    <div className="toast-container">
      {toasts.map(t => {
        const Icon = icons[t.type];
        return (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <Icon size={16} color={colors[t.type]} />
            <span style={{ flex: 1, fontSize: 13 }}>{t.message}</span>
            <button className="btn-icon" onClick={() => setToasts(ts => ts.filter(x => x.id !== t.id))} style={{ padding: 2 }}>
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

// ===== Modal =====
export const Modal = ({ open, onClose, title, children, size = '', footer }) => {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${size}`}>
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
};

// ===== ConfirmDialog =====
export const ConfirmDialog = ({ open, onClose, onConfirm, title = 'Confirm Delete', message = 'Are you sure you want to delete this record? This action cannot be undone.' }) => {
  if (!open) return null;
  return (
    <div className="modal-backdrop">
      <div className="confirm-dialog">
        <div className="confirm-icon"><AlertCircle size={28} /></div>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
        <p style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 24 }}>{message}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={() => { onConfirm(); onClose(); }}>Delete</button>
        </div>
      </div>
    </div>
  );
};

// ===== StatusBadge =====
export const StatusBadge = ({ status }) => {
  const s = (status || '').toLowerCase();
  let cls = 'badge-secondary';
  if (['completed','approved','passed','paid','active','resolved','closed','converted'].some(x => s.includes(x))) cls = 'badge-success';
  else if (['in progress','partially paid','in discussion','rework'].some(x => s.includes(x))) cls = 'badge-info';
  else if (['pending','draft','new','sent','open','scheduled'].some(x => s.includes(x))) cls = 'badge-warning';
  else if (['rejected','failed','cancelled','lost','overdue','delayed'].some(x => s.includes(x))) cls = 'badge-danger';
  return <span className={`badge ${cls}`}>{status}</span>;
};

// ===== PriorityBadge =====
export const PriorityBadge = ({ priority }) => {
  const map = { High: 'badge-danger', Critical: 'badge-danger', Medium: 'badge-warning', Low: 'badge-success' };
  return <span className={`badge ${map[priority] || 'badge-secondary'}`}>{priority}</span>;
};

// ===== SearchBar =====
export const SearchBar = ({ value, onChange, placeholder = 'Search...' }) => (
  <div className="search-box">
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--text3)', flexShrink: 0 }}>
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
    </svg>
    <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
  </div>
);

// ===== FilterSelect =====
export const FilterSelect = ({ value, onChange, options, placeholder = 'All' }) => (
  <select className="form-select" value={value} onChange={e => onChange(e.target.value)} style={{ minWidth: 140 }}>
    <option value="">{placeholder}</option>
    {options.map(o => <option key={o} value={o}>{o}</option>)}
  </select>
);

// ===== ProgressBar =====
export const ProgressBar = ({ value, color = 'var(--primary)' }) => (
  <div className="progress-bar" style={{ minWidth: 80 }}>
    <div className="progress-fill" style={{ width: `${Math.min(100, value || 0)}%`, background: color }} />
  </div>
);

// ===== FormField =====
export const FormField = ({ label, required, children, full }) => (
  <div className={`form-group${full ? ' form-full' : ''}`}>
    <label className="form-label">{label}{required && <span style={{ color: 'var(--danger)' }}> *</span>}</label>
    {children}
  </div>
);

// ===== Input, Select, Textarea helpers =====
export const Input = ({ ...props }) => <input className="form-input" {...props} />;
export const Select = ({ children, ...props }) => <select className="form-select" {...props}>{children}</select>;
export const Textarea = ({ ...props }) => <textarea className="form-textarea" {...props} />;

// ===== EmptyState =====
export const EmptyState = ({ message = 'No records found' }) => (
  <div className="empty-state">
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ color: 'var(--text3)' }}>
      <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 9h6M9 13h6M9 17h4" />
    </svg>
    <p>{message}</p>
  </div>
);

// ===== ExportBtn / PrintBtn (dummy) =====
export const ExportBtn = () => (
  <button className="btn btn-secondary btn-sm" onClick={() => toast.info('Export started — CSV download initiated')}>⬇ Export</button>
);
export const PrintBtn = () => (
  <button className="btn btn-secondary btn-sm" onClick={() => { toast.info('Print dialog opening...'); setTimeout(window.print, 300); }}>🖨 Print</button>
);

// ===== AuditLog Section =====
export const AuditLogSection = ({ recordId }) => {
  const logs = (JSON.parse(localStorage.getItem('auditLogs') || '[]')).filter(l => l.recordId === recordId);
  return (
    <div style={{ marginTop: 24 }}>
      <div className="card-title" style={{ marginBottom: 12 }}>📋 Audit Log</div>
      {logs.length === 0 ? <p style={{ color: 'var(--text3)', fontSize: 12 }}>No audit history.</p> : (
        <div className="table-wrap">
          <table className="audit-table">
            <thead>
              <tr>
                {['#','Module','Field','Previous','New Value','Updated By','Date & Time'].map(h => <th key={h}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {logs.map((l, i) => (
                <tr key={l.id}>
                  <td>{i + 1}</td><td>{l.module}</td><td>{l.field}</td>
                  <td style={{ color: 'var(--danger)' }}>{l.prev || '—'}</td>
                  <td style={{ color: 'var(--success)' }}>{l.next}</td>
                  <td>{l.updatedBy}</td>
                  <td>{new Date(l.updatedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

// ===== PageHeader =====
export const PageHeader = ({ title, subtitle, actions }) => (
  <div className="page-header">
    <div>
      <h1 className="page-title">{title}</h1>
      {subtitle && <p className="page-subtitle">{subtitle}</p>}
    </div>
    <div className="header-actions">{actions}</div>
  </div>
);

// ===== Tabs =====
export const Tabs = ({ tabs, active, onChange }) => (
  <div className="tabs">
    {tabs.map(t => (
      <div key={t.key} className={`tab${active === t.key ? ' active' : ''}`} onClick={() => onChange(t.key)}>
        {t.label} {t.count !== undefined && <span className="nav-badge" style={{ position: 'static', marginLeft: 6 }}>{t.count}</span>}
      </div>
    ))}
  </div>
);

// ===== Pending & History Table Shells =====
export const PENDING_COLS = ['Sr.No','Ref No','Work Order','Title','Assigned To','Dept','Priority','Start Date','Due Date','Status','Pending Since','Next Action','Created By','Actions'];
export const HISTORY_COLS = ['Sr.No','Ref No','Work Order','Title','Prev Status','Current Status','Updated By','Updated Date','Remarks','Completion','Actions'];
