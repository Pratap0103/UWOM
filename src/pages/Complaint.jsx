import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, PriorityBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog, USERS, PRIORITIES, STATUS_COMPLAINT } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', woId:'', date:'', description:'', priority:'Medium', assignedTo:'', expectedResolution:'', actualResolution:'', status:'Open', resolution:'', remarks:'' };

export default function Complaint() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const wos = ls.get('workOrders');
  const [records, setRecords] = useState(() => ls.get('complaints'));
  const [tab, setTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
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
      addAuditLog('Complaint', form.id, 'status', selected?.status, form.status, user?.name);
      toast.success('Complaint updated');
    } else {
      updated = [{ ...form, id: genId('CMP'), createdBy: user?.name, createdAt: now() }, ...records];
      toast.success('Complaint raised');
    }
    ls.set('complaints', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const closeComplaint = (id) => {
    const u = records.map(r => r.id === id ? { ...r, status: 'Closed', actualResolution: new Date().toISOString().split('T')[0] } : r);
    ls.set('complaints', u); setRecords(u);
    toast.success('Complaint closed');
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('complaints', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };

  const filtered = records.filter(r =>
    (!search || r.description?.toLowerCase().includes(search.toLowerCase()) || r.id?.toLowerCase().includes(search.toLowerCase())) &&
    (!statusFilter || r.status === statusFilter) && (!priorityFilter || r.priority === priorityFilter)
  );
  const pending = filtered.filter(r => !['Closed', 'Resolved'].includes(r.status));
  const history = filtered.filter(r => ['Closed', 'Resolved'].includes(r.status));

  const open = records.filter(r => r.status === 'Open').length;
  const inProg = records.filter(r => r.status === 'In Progress').length;
  const escalated = records.filter(r => r.status === 'Escalated').length;

  return (
    <div>
      <PageHeader title="💬 Complaint Management" subtitle={`${records.length} complaints`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={() => { setForm(EMPTY); setIsEdit(false); setShowForm(true); }}><Plus size={16} /> Raise Complaint</button></>
      } />

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        {[{ label: 'Open', val: open, color: 'var(--danger)' }, { label: 'In Progress', val: inProg, color: 'var(--warning)' }, { label: 'Escalated', val: escalated, color: 'var(--primary)' }, { label: 'Resolved', val: records.filter(r => r.status === 'Resolved').length, color: 'var(--success)' }].map(s => (
          <div key={s.label} className="card" style={{ flex: 1, padding: '12px 16px', borderLeft: `3px solid ${s.color}` }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search complaint..." />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={STATUS_COMPLAINT} placeholder="All Status" />
        <FilterSelect value={priorityFilter} onChange={setPriorityFilter} options={PRIORITIES} placeholder="All Priority" />
      </div>
      <Tabs tabs={[{ key: 'pending', label: 'Open/Active', count: pending.length }, { key: 'history', label: 'Closed/Resolved', count: history.length }]} active={tab} onChange={setTab} />
      {tab === 'pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>CMP ID</th><th>WO</th><th>Description</th><th>Priority</th><th>Assigned To</th><th>Expected</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length === 0 ? <tr><td colSpan={9}><div style={{ padding: 32, textAlign: 'center', color: 'var(--text3)' }}>No open complaints</div></td></tr> :
                pending.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td><span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--primary)', fontSize: 12 }}>{r.id}</span></td>
                    <td>{r.woId}</td>
                    <td style={{ maxWidth: 200, color: 'var(--text)' }}>{r.description}</td>
                    <td><PriorityBadge priority={r.priority} /></td>
                    <td>{r.assignedTo || '—'}</td>
                    <td>{r.expectedResolution || '—'}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon primary" onClick={() => openView(r)}>👁</button>
                        <button className="btn-icon" onClick={() => openEdit(r)}>✏️</button>
                        <button className="btn-icon danger" onClick={() => { setDeleteId(r.id); setShowConfirm(true); }}>🗑</button>
                        <button className="btn btn-success btn-sm" onClick={() => closeComplaint(r.id)}>✓ Close</button>
                        <button className="btn btn-outline btn-sm" onClick={() => { toast.success('Going to Closure...'); navigate('/closure'); }}>Closure <ChevronRight size={12} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ) : <HistoryTable records={history} onView={openView} />}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={isEdit ? '✏️ Edit Complaint' : '➕ Raise Complaint'} size="modal-lg"
        footer={<><button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>{isEdit && <button className="btn btn-success" onClick={() => closeComplaint(form.id)}>✓ Close Complaint</button>}<button className="btn btn-primary" onClick={save}>{isEdit ? 'Update' : 'Save Complaint'}</button></>}>
        <div className="form-grid">
          <FormField label="Complaint ID"><Input value={form.id || 'Auto-generated'} disabled /></FormField>
          <FormField label="Work Order" required>
            <Select value={form.woId} onChange={e => setForm(f => ({ ...f, woId: e.target.value }))}>
              <option value="">Select WO</option>
              {wos.map(w => <option key={w.id} value={w.id}>{w.id} — {w.projectName}</option>)}
            </Select>
          </FormField>
          <FormField label="Complaint Date"><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></FormField>
          <FormField label="Priority">
            <Select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </Select>
          </FormField>
          <FormField label="Assigned To">
            <Select value={form.assignedTo} onChange={e => setForm(f => ({ ...f, assignedTo: e.target.value }))}>
              <option value="">Select</option>
              {USERS.map(u => <option key={u.id}>{u.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Expected Resolution"><Input type="date" value={form.expectedResolution} onChange={e => setForm(f => ({ ...f, expectedResolution: e.target.value }))} /></FormField>
          <FormField label="Actual Resolution"><Input type="date" value={form.actualResolution} onChange={e => setForm(f => ({ ...f, actualResolution: e.target.value }))} /></FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {STATUS_COMPLAINT.map(s => <option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Photo Upload">
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>📷 Upload <input type="file" accept="image/*" style={{ display: 'none' }} onChange={() => toast.info('Photo attached')} /></label>
          </FormField>
          <FormField label="Complaint Description" full><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe the complaint..." /></FormField>
          <FormField label="Resolution Remarks" full><Textarea value={form.resolution} onChange={e => setForm(f => ({ ...f, resolution: e.target.value }))} rows={2} placeholder="Resolution taken..." /></FormField>
        </div>
      </Modal>
      <ViewModal open={showView} onClose={() => setShowView(false)} title="Complaint" record={selected} />
      <ConfirmDialog open={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={() => deleteRec(deleteId)} />
    </div>
  );
}
