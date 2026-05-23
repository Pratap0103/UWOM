import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight, AlertTriangle } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog, STATUS_WARRANTY } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', woId:'', startDate:'', endDate:'', supportPeriod:'12 months', renewalDate:'', status:'Active', alertStatus:'None', remarks:'' };

const getDaysLeft = (endDate) => {
  if (!endDate) return null;
  const diff = Math.ceil((new Date(endDate) - new Date()) / (1000*60*60*24));
  return diff;
};

export default function Warranty() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const wos = ls.get('workOrders');
  const [records, setRecords] = useState(() => ls.get('warranties'));
  const [tab, setTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showView, setShowView] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [isEdit, setIsEdit] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const save = () => {
    if (!form.woId) { toast.error('Work Order required'); return; }
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? { ...form } : r);
      toast.success('Warranty updated');
    } else {
      updated = [{ ...form, id: genId('WAR'), createdBy: user?.name, createdAt: now() }, ...records];
      toast.success('Warranty created');
    }
    ls.set('warranties', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const getAlertClass = (r) => {
    const days = getDaysLeft(r.endDate);
    if (days === null) return null;
    if (days <= 7) return { label: `⚠ Expires in ${days} days`, cls: 'badge-danger' };
    if (days <= 15) return { label: `⚠ Expires in ${days} days`, cls: 'badge-warning' };
    if (days <= 30) return { label: `ℹ Expires in ${days} days`, cls: 'badge-info' };
    return null;
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('warranties', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };

  const filtered = records.filter(r =>
    (!search || r.woId?.includes(search)) && (!statusFilter || r.status === statusFilter)
  );
  const pending = filtered.filter(r => ['Active', 'Expiring Soon'].includes(r.status));
  const history = filtered.filter(r => ['Expired', 'Renewed'].includes(r.status));

  return (
    <div>
      <PageHeader title="🛡️ Warranty / Support" subtitle={`${records.length} warranties`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={() => { setForm(EMPTY); setIsEdit(false); setShowForm(true); }}><Plus size={16} /> Add Warranty</button></>
      } />

      {/* Alert summary */}
      {records.some(r => getDaysLeft(r.endDate) !== null && getDaysLeft(r.endDate) <= 30 && getDaysLeft(r.endDate) > 0) && (
        <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
          <AlertTriangle size={18} style={{ color: 'var(--warning)', flexShrink: 0 }} />
          <span style={{ fontSize: 13, color: 'var(--warning)' }}>{records.filter(r => getDaysLeft(r.endDate) !== null && getDaysLeft(r.endDate) <= 30 && getDaysLeft(r.endDate) > 0).length} warranty(ies) expiring within 30 days — please review</span>
        </div>
      )}

      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by WO..." />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={STATUS_WARRANTY} placeholder="All Status" />
      </div>
      <Tabs tabs={[{ key: 'pending', label: 'Active', count: pending.length }, { key: 'history', label: 'Expired/Renewed', count: history.length }]} active={tab} onChange={setTab} />
      {tab === 'pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>WAR ID</th><th>WO</th><th>Start Date</th><th>End Date</th><th>Support Period</th><th>Days Left</th><th>Alert</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length === 0 ? <tr><td colSpan={10}><div style={{ padding: 32, textAlign: 'center', color: 'var(--text3)' }}>No active warranties</div></td></tr> :
                pending.map((r, i) => {
                  const alert = getAlertClass(r);
                  const days = getDaysLeft(r.endDate);
                  return (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td><span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--primary)', fontSize: 12 }}>{r.id}</span></td>
                      <td>{r.woId}</td>
                      <td>{r.startDate || '—'}</td>
                      <td>{r.endDate || '—'}</td>
                      <td>{r.supportPeriod || '—'}</td>
                      <td style={{ color: days !== null && days <= 30 ? 'var(--warning)' : 'var(--success)', fontWeight: 600 }}>{days !== null ? `${days} days` : '—'}</td>
                      <td>{alert ? <span className={`badge ${alert.cls}`}>{alert.label}</span> : <span className="badge badge-success">✓ OK</span>}</td>
                      <td><StatusBadge status={r.status} /></td>
                      <td>
                        <div className="actions-cell">
                          <button className="btn-icon primary" onClick={() => openView(r)}>👁</button>
                          <button className="btn-icon" onClick={() => openEdit(r)}>✏️</button>
                          <button className="btn-icon danger" onClick={() => { setDeleteId(r.id); setShowConfirm(true); }}>🗑</button>
                          <button className="btn btn-warning btn-sm" onClick={() => { toast.success('Navigating to complaints...'); navigate('/complaint'); }}>Complaint <ChevronRight size={12} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      ) : <HistoryTable records={history} onView={openView} />}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={isEdit ? '✏️ Edit Warranty' : '➕ New Warranty'} size="modal-lg"
        footer={<><button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button><button className="btn btn-warning" onClick={() => { save(); setTimeout(() => navigate('/complaint'), 600); }}>Save & Raise Complaint</button><button className="btn btn-primary" onClick={save}>{isEdit ? 'Update' : 'Save Warranty'}</button></>}>
        <div className="form-grid">
          <FormField label="Warranty ID"><Input value={form.id || 'Auto-generated'} disabled /></FormField>
          <FormField label="Work Order" required>
            <Select value={form.woId} onChange={e => setForm(f => ({ ...f, woId: e.target.value }))}>
              <option value="">Select WO</option>
              {wos.map(w => <option key={w.id} value={w.id}>{w.id} — {w.projectName}</option>)}
            </Select>
          </FormField>
          <FormField label="Warranty Start Date"><Input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} /></FormField>
          <FormField label="Warranty End Date"><Input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} /></FormField>
          <FormField label="Support Period"><Input value={form.supportPeriod} onChange={e => setForm(f => ({ ...f, supportPeriod: e.target.value }))} placeholder="e.g. 12 months" /></FormField>
          <FormField label="Renewal Alert Date"><Input type="date" value={form.renewalDate} onChange={e => setForm(f => ({ ...f, renewalDate: e.target.value }))} /></FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {STATUS_WARRANTY.map(s => <option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Alert Status">
            <Select value={form.alertStatus} onChange={e => setForm(f => ({ ...f, alertStatus: e.target.value }))}>
              {['None', '30-day alert', '15-day alert', '7-day alert'].map(s => <option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Remarks" full><Textarea value={form.remarks} onChange={e => setForm(f => ({ ...f, remarks: e.target.value }))} rows={2} /></FormField>
        </div>
      </Modal>
      <ViewModal open={showView} onClose={() => setShowView(false)} title="Warranty" record={selected} />
      <ConfirmDialog open={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={() => deleteRec(deleteId)} />
    </div>
  );
}
