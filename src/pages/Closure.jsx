import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea } from '../components/UI.jsx';
import { ViewModal } from '../components/Module.jsx';
import { ls, genId, now } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', woId:'', completionDate:'', finalStatus:'Completed', pendingPayment:'', pendingComplaint:'', clientFeedback:'', closureRemarks:'', closedBy:'', closureDate:'', status:'Draft' };

export default function Closure() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const wos = ls.get('workOrders');
  const [records, setRecords] = useState(() => ls.get('closures'));
  const [tab, setTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showView, setShowView] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [isEdit, setIsEdit] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const closeWO = () => {
    if (!form.woId) { toast.error('Work Order required'); return; }
    const closureDate = new Date().toISOString().split('T')[0];
    const final = { ...form, closedBy: form.closedBy || user?.name, closureDate, status: 'Closed', id: form.id || genId('CLO') };
    // Update WO status
    const wosU = ls.get('workOrders').map(w => w.id === form.woId ? { ...w, status: 'Completed' } : w);
    ls.set('workOrders', wosU);
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? final : r);
    } else {
      updated = [{ ...final, createdBy: user?.name, createdAt: now() }, ...records];
    }
    ls.set('closures', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
    toast.success('Work Order closed successfully!');
    setTimeout(() => navigate('/reports'), 1000);
  };

  const save = () => {
    if (!form.woId) { toast.error('Work Order required'); return; }
    const final = { ...form, id: form.id || genId('CLO'), createdBy: user?.name };
    let updated;
    if (isEdit) { updated = records.map(r => r.id === form.id ? final : r); } else { updated = [{ ...final, createdAt: now() }, ...records]; }
    ls.set('closures', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
    toast.success('Closure record saved');
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('closures', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };

  const filtered = records.filter(r => !search || r.woId?.includes(search));
  const pending = filtered.filter(r => r.status !== 'Closed');
  const history = filtered.filter(r => r.status === 'Closed');

  // Get WOs eligible for closure
  const eligibleWOs = wos.filter(w => !records.find(r => r.woId === w.id && r.status === 'Closed'));
  const closedCount = wos.filter(w => w.status === 'Completed').length;

  return (
    <div>
      <PageHeader title="📁 Closure" subtitle={`${closedCount} work orders closed`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={() => { setForm(EMPTY); setIsEdit(false); setShowForm(true); }}><Plus size={16} /> New Closure</button></>
      } />

      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        {[{ label: 'Total WOs', val: wos.length, color: 'var(--primary)' }, { label: 'Closed', val: closedCount, color: 'var(--success)' }, { label: 'Active', val: wos.filter(w => w.status === 'Active').length, color: 'var(--warning)' }, { label: 'Closure Records', val: records.length, color: 'var(--info)' }].map(s => (
          <div key={s.label} className="card" style={{ flex: 1, padding: '12px 16px', borderLeft: `3px solid ${s.color}` }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by WO..." />
      </div>
      <Tabs tabs={[{ key: 'pending', label: 'Draft/In Progress', count: pending.length }, { key: 'history', label: 'Closed', count: history.length }]} active={tab} onChange={setTab} />

      <div className="table-wrap">
        <table>
          <thead><tr><th>#</th><th>CLO ID</th><th>WO</th><th>Completion Date</th><th>Pending Payment</th><th>Pending Complaints</th><th>Client Feedback</th><th>Closed By</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {(tab === 'pending' ? pending : history).length === 0 ? (
              <tr><td colSpan={10}><div style={{ padding: 32, textAlign: 'center', color: 'var(--text3)' }}>No records</div></td></tr>
            ) : (tab === 'pending' ? pending : history).map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td>
                <td><span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--primary)', fontSize: 12 }}>{r.id}</span></td>
                <td>{r.woId}</td>
                <td>{r.completionDate || '—'}</td>
                <td style={{ color: r.pendingPayment ? 'var(--danger)' : 'var(--success)' }}>{r.pendingPayment || 'None'}</td>
                <td style={{ color: r.pendingComplaint ? 'var(--warning)' : 'var(--success)' }}>{r.pendingComplaint || 'None'}</td>
                <td style={{ fontSize: 12, color: 'var(--text2)' }}>{r.clientFeedback || '—'}</td>
                <td>{r.closedBy || '—'}</td>
                <td><StatusBadge status={r.status || 'Draft'} /></td>
                <td>
                  <div className="actions-cell">
                    <button className="btn-icon primary" onClick={() => openView(r)}>👁</button>
                    <button className="btn-icon" onClick={() => openEdit(r)}>✏️</button>
                    <button className="btn-icon danger" onClick={() => { setDeleteId(r.id); setShowConfirm(true); }}>🗑</button>
                    {r.status !== 'Closed' && <button className="btn btn-danger btn-sm" onClick={() => { setForm(r); closeWO(); }}>Close WO</button>}
                    <button className="btn btn-outline btn-sm" onClick={() => navigate('/reports')}>MIS <ChevronRight size={12} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title={isEdit ? '✏️ Edit Closure' : '➕ New Closure'} size="modal-lg"
        footer={<><button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button><button className="btn btn-danger" onClick={closeWO}>🔒 Close Work Order</button><button className="btn btn-primary" onClick={save}>Save Draft</button></>}>
        <div className="form-grid">
          <FormField label="Closure ID"><Input value={form.id || 'Auto-generated'} disabled /></FormField>
          <FormField label="Work Order" required>
            <Select value={form.woId} onChange={e => setForm(f => ({ ...f, woId: e.target.value }))}>
              <option value="">Select WO</option>
              {eligibleWOs.map(w => <option key={w.id} value={w.id}>{w.id} — {w.projectName} ({w.status})</option>)}
            </Select>
          </FormField>
          <FormField label="Completion Date"><Input type="date" value={form.completionDate} onChange={e => setForm(f => ({ ...f, completionDate: e.target.value }))} /></FormField>
          <FormField label="Final Status">
            <Select value={form.finalStatus} onChange={e => setForm(f => ({ ...f, finalStatus: e.target.value }))}>
              {['Completed', 'Partially Completed', 'Disputed', 'Terminated'].map(s => <option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Pending Payment"><Input value={form.pendingPayment} onChange={e => setForm(f => ({ ...f, pendingPayment: e.target.value }))} placeholder="None or amount" /></FormField>
          <FormField label="Pending Complaints"><Input value={form.pendingComplaint} onChange={e => setForm(f => ({ ...f, pendingComplaint: e.target.value }))} placeholder="None or count" /></FormField>
          <FormField label="Closed By"><Input value={form.closedBy || user?.name} onChange={e => setForm(f => ({ ...f, closedBy: e.target.value }))} /></FormField>
          <FormField label="Closure Date"><Input type="date" value={form.closureDate || new Date().toISOString().split('T')[0]} onChange={e => setForm(f => ({ ...f, closureDate: e.target.value }))} /></FormField>
          <FormField label="Client Feedback" full><Textarea value={form.clientFeedback} onChange={e => setForm(f => ({ ...f, clientFeedback: e.target.value }))} placeholder="Client feedback / rating..." /></FormField>
          <FormField label="Closure Remarks" full><Textarea value={form.closureRemarks} onChange={e => setForm(f => ({ ...f, closureRemarks: e.target.value }))} rows={2} /></FormField>
        </div>
      </Modal>
      <ViewModal open={showView} onClose={() => setShowView(false)} title="Closure" record={selected} />
      <ConfirmDialog open={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={() => deleteRec(deleteId)} />
    </div>
  );
}
