import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, PriorityBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog, CLIENTS, USERS, WORK_TYPES, PRIORITIES, STATUS_ENQUIRY } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', date:'', clientName:'', contact:'', mobile:'', email:'', workType:'', requirement:'', location:'', budget:'', startDate:'', priority:'Medium', assignedTo:'', status:'New', remarks:'' };

export default function Enquiry() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState(() => ls.get('enquiries'));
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
    if (!form.clientName || !form.requirement) { toast.error('Client Name and Requirement are required'); return; }
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? { ...form } : r);
      addAuditLog('Enquiry', form.id, 'status', selected?.status, form.status, user?.name);
      toast.success('Enquiry updated successfully');
    } else {
      const newRec = { ...form, id: genId('ENQ'), createdBy: user?.name, createdAt: now() };
      updated = [newRec, ...records];
      toast.success('Enquiry created successfully');
    }
    ls.set('enquiries', updated);
    setRecords(updated);
    setShowForm(false);
    setForm(EMPTY);
  };

  const deleteRec = (id) => {
    const updated = records.filter(r => r.id !== id);
    ls.set('enquiries', updated);
    setRecords(updated);
    toast.success('Enquiry deleted');
  };

  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };
  const openDelete = (id) => { setDeleteId(id); setShowConfirm(true); };

  const convertToProposal = (r) => {
    const existing = ls.get('proposals').find(p => p.enquiryId === r.id);
    if (existing) { toast.warning('Proposal already exists for this enquiry'); navigate('/proposal'); return; }
    const proposals = ls.get('proposals');
    const newProp = { id: genId('PRO'), enquiryId: r.id, clientName: r.clientName, workType: r.workType, date: new Date().toISOString().split('T')[0], scope: r.requirement, cost: r.budget, tax: 0, discount: 0, finalAmount: r.budget, validTill: '', paymentTerms: '', timeline: '', preparedBy: user?.name, status: 'Draft', remarks: r.remarks };
    ls.set('proposals', [newProp, ...proposals]);
    // update enquiry status
    const enqUpdated = records.map(x => x.id === r.id ? { ...x, status: 'Proposal Sent' } : x);
    ls.set('enquiries', enqUpdated); setRecords(enqUpdated);
    toast.success('Converted to Proposal! Redirecting...');
    setTimeout(() => navigate('/proposal'), 1000);
  };

  const filtered = records.filter(r => {
    const inSearch = !search || r.clientName?.toLowerCase().includes(search.toLowerCase()) || r.id?.toLowerCase().includes(search.toLowerCase());
    const inStatus = !statusFilter || r.status === statusFilter;
    const inPriority = !priorityFilter || r.priority === priorityFilter;
    return inSearch && inStatus && inPriority;
  });

  const pending = filtered.filter(r => !['Converted', 'Lost', 'Cancelled'].includes(r.status));
  const history = filtered.filter(r => ['Converted', 'Lost', 'Cancelled'].includes(r.status));

  return (
    <div>
      <PageHeader title="📋 Enquiry Management" subtitle={`${records.length} total enquiries`} actions={
        <>
          <ExportBtn /><PrintBtn />
          <button className="btn btn-primary" onClick={() => { setForm(EMPTY); setIsEdit(false); setShowForm(true); }}>
            <Plus size={16} /> Add Enquiry
          </button>
        </>
      } />

      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by client, ID..." />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={STATUS_ENQUIRY} placeholder="All Status" />
        <FilterSelect value={priorityFilter} onChange={setPriorityFilter} options={PRIORITIES} placeholder="All Priority" />
      </div>

      <Tabs tabs={[{ key:'pending', label:'Pending', count:pending.length },{ key:'history', label:'History', count:history.length }]} active={tab} onChange={setTab} />

      {tab === 'pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Ref No</th><th>Client</th><th>Work Type</th><th>Assigned To</th><th>Priority</th><th>Budget</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length === 0 ? <tr><td colSpan={10}><div style={{padding:32,textAlign:'center',color:'var(--text3)'}}>No pending enquiries</div></td></tr> :
                pending.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i+1}</td>
                    <td><span style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary)',fontSize:12}}>{r.id}</span></td>
                    <td style={{fontWeight:500}}>{r.clientName}</td>
                    <td>{r.workType||'—'}</td>
                    <td>{r.assignedTo||'—'}</td>
                    <td><PriorityBadge priority={r.priority}/></td>
                    <td>₹{(r.budget||0).toLocaleString()}</td>
                    <td>{r.date||'—'}</td>
                    <td><StatusBadge status={r.status}/></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon primary" onClick={()=>openView(r)} title="View">👁</button>
                        <button className="btn-icon" onClick={()=>openEdit(r)} title="Edit">✏️</button>
                        <button className="btn-icon danger" onClick={()=>openDelete(r.id)} title="Delete">🗑</button>
                        {r.status !== 'Converted' && <button className="btn btn-success btn-sm" onClick={()=>convertToProposal(r)}>Convert <ChevronRight size={12}/></button>}
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      ) : (
        <HistoryTable records={history} onView={openView} />
      )}

      {/* Form Modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title={isEdit ? '✏️ Edit Enquiry' : '➕ New Enquiry'} size="modal-lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            {isEdit && form.status !== 'Converted' && (
              <button className="btn btn-success" onClick={() => { save(); setTimeout(() => convertToProposal(form), 500); }}>
                Save & Convert <ChevronRight size={14} />
              </button>
            )}
            <button className="btn btn-primary" onClick={save}>{isEdit ? 'Update Enquiry' : 'Save Enquiry'}</button>
          </>
        }
      >
        <div className="form-grid">
          <FormField label="Enquiry ID"><Input value={form.id || 'Auto-generated'} disabled /></FormField>
          <FormField label="Enquiry Date" required><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></FormField>
          <FormField label="Client Name" required>
            <Select value={form.clientName} onChange={e => { const c=CLIENTS.find(x=>x.name===e.target.value); setForm(f=>({...f,clientName:e.target.value,contact:c?.contact||'',mobile:c?.mobile||'',email:c?.email||''})); }}>
              <option value="">Select Client</option>
              {CLIENTS.map(c => <option key={c.id}>{c.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Contact Person"><Input value={form.contact} onChange={e => setForm(f=>({...f,contact:e.target.value}))} /></FormField>
          <FormField label="Mobile"><Input value={form.mobile} onChange={e => setForm(f=>({...f,mobile:e.target.value}))} /></FormField>
          <FormField label="Email"><Input type="email" value={form.email} onChange={e => setForm(f=>({...f,email:e.target.value}))} /></FormField>
          <FormField label="Work Type">
            <Select value={form.workType} onChange={e => setForm(f=>({...f,workType:e.target.value}))}>
              <option value="">Select Work Type</option>
              {WORK_TYPES.map(w => <option key={w}>{w}</option>)}
            </Select>
          </FormField>
          <FormField label="Priority">
            <Select value={form.priority} onChange={e => setForm(f=>({...f,priority:e.target.value}))}>
              {PRIORITIES.map(p => <option key={p}>{p}</option>)}
            </Select>
          </FormField>
          <FormField label="Site Location"><Input value={form.location} onChange={e => setForm(f=>({...f,location:e.target.value}))} placeholder="City/Area" /></FormField>
          <FormField label="Expected Budget (₹)"><Input type="number" value={form.budget} onChange={e => setForm(f=>({...f,budget:Number(e.target.value)}))} /></FormField>
          <FormField label="Expected Start Date"><Input type="date" value={form.startDate} onChange={e => setForm(f=>({...f,startDate:e.target.value}))} /></FormField>
          <FormField label="Assigned To">
            <Select value={form.assignedTo} onChange={e => setForm(f=>({...f,assignedTo:e.target.value}))}>
              <option value="">Select Person</option>
              {USERS.filter(u=>['Admin','Project Manager'].includes(u.role)).map(u => <option key={u.id}>{u.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e => setForm(f=>({...f,status:e.target.value}))}>
              {STATUS_ENQUIRY.map(s => <option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Requirement Details" full>
            <Textarea value={form.requirement} onChange={e => setForm(f=>({...f,requirement:e.target.value}))} placeholder="Describe the requirement in detail..." />
          </FormField>
          <FormField label="Remarks" full>
            <Textarea value={form.remarks} onChange={e => setForm(f=>({...f,remarks:e.target.value}))} rows={2} />
          </FormField>
        </div>
      </Modal>

      <ViewModal open={showView} onClose={() => setShowView(false)} title="Enquiry" record={selected} />
      <ConfirmDialog open={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={() => deleteRec(deleteId)} />
    </div>
  );
}
