import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog, USERS } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', woId:'', description:'', reason:'', costImpact:'', timelineImpact:'', requestedBy:'', requestedDate:'', approvalStatus:'Pending', remarks:'' };

export default function ScopeChange() {
  const { user } = useAuth();
  const wos = ls.get('workOrders');
  const [records, setRecords] = useState(() => ls.get('scopeChanges'));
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
    if (!form.woId || !form.description) { toast.error('WO and description required'); return; }
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? { ...form } : r);
      addAuditLog('ScopeChange', form.id, 'approvalStatus', selected?.approvalStatus, form.approvalStatus, user?.name);
      toast.success('Scope change updated');
    } else {
      updated = [{ ...form, id: genId('SCR'), createdBy: user?.name, createdAt: now() }, ...records];
      toast.success('Scope change request created');
    }
    ls.set('scopeChanges', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const quickApprove = (id, status) => {
    const u = records.map(r => r.id === id ? { ...r, approvalStatus: status } : r);
    ls.set('scopeChanges', u); setRecords(u); toast.success(`Request ${status}`);
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('scopeChanges', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };

  const filtered = records.map(r => ({ ...r, status: r.approvalStatus }))
    .filter(r => (!search || r.description?.toLowerCase().includes(search.toLowerCase())) && (!statusFilter || r.approvalStatus === statusFilter));
  const pending = filtered.filter(r => r.approvalStatus === 'Pending');
  const history = filtered.filter(r => r.approvalStatus !== 'Pending');

  return (
    <div>
      <PageHeader title="🔄 Scope Change Request" subtitle={`${records.length} requests`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={() => { setForm(EMPTY); setIsEdit(false); setShowForm(true); }}><Plus size={16} /> New Request</button></>
      } />
      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search scope change..." />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={['Pending', 'Approved', 'Rejected']} placeholder="All Status" />
      </div>
      <Tabs tabs={[{ key: 'pending', label: 'Pending', count: pending.length }, { key: 'history', label: 'Processed', count: history.length }]} active={tab} onChange={setTab} />
      {tab === 'pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>SCR ID</th><th>WO</th><th>Description</th><th>Cost Impact</th><th>Timeline</th><th>Requested By</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length === 0 ? <tr><td colSpan={10}><div style={{ padding: 32, textAlign: 'center', color: 'var(--text3)' }}>No pending scope changes</div></td></tr> :
                pending.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td><span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--primary)', fontSize: 12 }}>{r.id}</span></td>
                    <td>{r.woId}</td>
                    <td style={{ maxWidth: 200 }}>{r.description}</td>
                    <td style={{ color: 'var(--warning)' }}>₹{(r.costImpact || 0).toLocaleString()}</td>
                    <td>{r.timelineImpact || '—'}</td>
                    <td>{r.requestedBy || '—'}</td>
                    <td>{r.requestedDate || '—'}</td>
                    <td><StatusBadge status={r.approvalStatus} /></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon primary" onClick={() => openView(r)}>👁</button>
                        <button className="btn-icon" onClick={() => openEdit(r)}>✏️</button>
                        <button className="btn-icon danger" onClick={() => { setDeleteId(r.id); setShowConfirm(true); }}>🗑</button>
                        <button className="btn btn-success btn-sm" onClick={() => quickApprove(r.id, 'Approved')}>✓ Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={() => quickApprove(r.id, 'Rejected')}>✗ Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ) : <HistoryTable records={history} onView={openView} />}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={isEdit ? '✏️ Edit Request' : '➕ New Scope Change'} size="modal-lg"
        footer={<><button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button><button className="btn btn-primary" onClick={save}>{isEdit ? 'Update' : 'Submit Request'}</button></>}>
        <div className="form-grid">
          <FormField label="Change Request No"><Input value={form.id || 'Auto-generated'} disabled /></FormField>
          <FormField label="Work Order" required>
            <Select value={form.woId} onChange={e => setForm(f => ({ ...f, woId: e.target.value }))}>
              <option value="">Select WO</option>
              {wos.map(w => <option key={w.id} value={w.id}>{w.id} — {w.projectName}</option>)}
            </Select>
          </FormField>
          <FormField label="Cost Impact (₹)"><Input type="number" value={form.costImpact} onChange={e => setForm(f => ({ ...f, costImpact: e.target.value }))} /></FormField>
          <FormField label="Timeline Impact"><Input value={form.timelineImpact} onChange={e => setForm(f => ({ ...f, timelineImpact: e.target.value }))} placeholder="e.g. 7 days" /></FormField>
          <FormField label="Requested By">
            <Select value={form.requestedBy} onChange={e => setForm(f => ({ ...f, requestedBy: e.target.value }))}>
              <option value="">Select</option>
              {USERS.map(u => <option key={u.id}>{u.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Requested Date"><Input type="date" value={form.requestedDate} onChange={e => setForm(f => ({ ...f, requestedDate: e.target.value }))} /></FormField>
          <FormField label="Approval Status">
            <Select value={form.approvalStatus} onChange={e => setForm(f => ({ ...f, approvalStatus: e.target.value }))}>
              {['Pending', 'Approved', 'Rejected', 'Under Review'].map(s => <option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Description" full><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe the change..." /></FormField>
          <FormField label="Reason" full><Textarea value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} placeholder="Reason for change..." rows={2} /></FormField>
          <FormField label="Remarks" full><Textarea value={form.remarks} onChange={e => setForm(f => ({ ...f, remarks: e.target.value }))} rows={2} /></FormField>
        </div>
      </Modal>
      <ViewModal open={showView} onClose={() => setShowView(false)} title="Scope Change" record={selected} />
      <ConfirmDialog open={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={() => deleteRec(deleteId)} />
    </div>
  );
}
