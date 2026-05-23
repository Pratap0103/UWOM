import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', woId:'', date:'', documents:'', trainingVideos:'', notes:'', clientAccepted:'Pending', acceptedBy:'', remarks:'', status:'Pending' };

export default function Handover() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const wos = ls.get('workOrders');
  const [records, setRecords] = useState(() => ls.get('handovers'));
  const [tab, setTab] = useState('pending');
  const [search, setSearch] = useState('');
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
      toast.success('Handover updated');
    } else {
      updated = [{ ...form, id: genId('HDV'), createdBy: user?.name, createdAt: now() }, ...records];
      toast.success('Handover created');
    }
    ls.set('handovers', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const startWarranty = (r) => {
    const warranties = ls.get('warranties');
    const existing = warranties.find(w => w.woId === r.woId);
    if (existing) { toast.warning('Warranty already exists'); navigate('/warranty'); return; }
    const startDate = r.date || new Date().toISOString().split('T')[0];
    const end = new Date(startDate); end.setFullYear(end.getFullYear() + 1);
    const endDate = end.toISOString().split('T')[0];
    const renewal = new Date(endDate); renewal.setDate(renewal.getDate() - 30);
    warranties.push({ id: genId('WAR'), woId: r.woId, startDate, endDate, supportPeriod: '12 months', renewalDate: renewal.toISOString().split('T')[0], status: 'Active', alertStatus: 'None', remarks: '', createdBy: user?.name, createdAt: now() });
    ls.set('warranties', warranties);
    const u = records.map(x => x.id === r.id ? { ...x, status: 'Completed' } : x);
    ls.set('handovers', u); setRecords(u);
    toast.success('Warranty started! Redirecting...');
    setTimeout(() => navigate('/warranty'), 1000);
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('handovers', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };

  const filtered = records.filter(r => !search || r.woId?.includes(search));
  const pending = filtered.filter(r => r.status !== 'Completed');
  const history = filtered.filter(r => r.status === 'Completed');

  return (
    <div>
      <PageHeader title="📦 Handover" subtitle={`${records.length} handovers`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={() => { setForm(EMPTY); setIsEdit(false); setShowForm(true); }}><Plus size={16} /> New Handover</button></>
      } />
      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by WO..." />
        <FilterSelect value="" onChange={() => {}} options={['Pending', 'Completed']} placeholder="All Status" />
      </div>
      <Tabs tabs={[{ key: 'pending', label: 'Pending Handovers', count: pending.length }, { key: 'history', label: 'Completed', count: history.length }]} active={tab} onChange={setTab} />
      {tab === 'pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>HDV ID</th><th>Work Order</th><th>Date</th><th>Documents</th><th>Client Accepted</th><th>Accepted By</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length === 0 ? <tr><td colSpan={9}><div style={{ padding: 32, textAlign: 'center', color: 'var(--text3)' }}>No pending handovers</div></td></tr> :
                pending.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i + 1}</td>
                    <td><span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--primary)', fontSize: 12 }}>{r.id}</span></td>
                    <td>{r.woId}</td>
                    <td>{r.date || '—'}</td>
                    <td style={{ fontSize: 12, color: 'var(--text2)' }}>{r.documents || '—'}</td>
                    <td><StatusBadge status={r.clientAccepted || 'Pending'} /></td>
                    <td>{r.acceptedBy || '—'}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon primary" onClick={() => openView(r)}>👁</button>
                        <button className="btn-icon" onClick={() => openEdit(r)}>✏️</button>
                        <button className="btn-icon danger" onClick={() => { setDeleteId(r.id); setShowConfirm(true); }}>🗑</button>
                        <button className="btn btn-success btn-sm" onClick={() => startWarranty(r)}>Start Warranty <ChevronRight size={12} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ) : <HistoryTable records={history} onView={openView} />}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={isEdit ? '✏️ Edit Handover' : '➕ New Handover'} size="modal-lg"
        footer={<><button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button><button className="btn btn-success" onClick={() => { save(); setTimeout(() => navigate('/warranty'), 600); }}>Save & Start Warranty <ChevronRight size={14} /></button><button className="btn btn-primary" onClick={save}>{isEdit ? 'Update' : 'Save Handover'}</button></>}>
        <div className="form-grid">
          <FormField label="Handover ID"><Input value={form.id || 'Auto-generated'} disabled /></FormField>
          <FormField label="Work Order" required>
            <Select value={form.woId} onChange={e => setForm(f => ({ ...f, woId: e.target.value }))}>
              <option value="">Select WO</option>
              {wos.map(w => <option key={w.id} value={w.id}>{w.id} — {w.projectName}</option>)}
            </Select>
          </FormField>
          <FormField label="Handover Date"><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></FormField>
          <FormField label="Client Accepted">
            <Select value={form.clientAccepted} onChange={e => setForm(f => ({ ...f, clientAccepted: e.target.value }))}>
              {['Pending', 'Accepted', 'Rejected', 'Conditional'].map(s => <option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Accepted By"><Input value={form.acceptedBy} onChange={e => setForm(f => ({ ...f, acceptedBy: e.target.value }))} placeholder="Client representative" /></FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {['Pending', 'In Progress', 'Completed'].map(s => <option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Documents Handed Over" full><Textarea value={form.documents} onChange={e => setForm(f => ({ ...f, documents: e.target.value }))} placeholder="List all documents..." /></FormField>
          <FormField label="Training Videos"><Input value={form.trainingVideos} onChange={e => setForm(f => ({ ...f, trainingVideos: e.target.value }))} placeholder="e.g. 3 videos" /></FormField>
          <FormField label="Signature Upload">
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>✍️ Upload <input type="file" style={{ display: 'none' }} onChange={() => toast.info('Signature uploaded')} /></label>
          </FormField>
          <FormField label="Handover Notes" full><Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} /></FormField>
          <FormField label="Remarks" full><Textarea value={form.remarks} onChange={e => setForm(f => ({ ...f, remarks: e.target.value }))} rows={2} /></FormField>
        </div>
      </Modal>
      <ViewModal open={showView} onClose={() => setShowView(false)} title="Handover" record={selected} />
      <ConfirmDialog open={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={() => deleteRec(deleteId)} />
    </div>
  );
}
