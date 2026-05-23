import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog, CLIENTS, USERS, WORK_TYPES, STATUS_PROPOSAL } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', enquiryId:'', clientName:'', workType:'', date:'', scope:'', cost:'', tax:'', discount:'', finalAmount:'', validTill:'', paymentTerms:'Net 30 days', timeline:'', preparedBy:'', status:'Draft', remarks:'' };

export default function Proposal() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState(() => ls.get('proposals'));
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

  const calc = (f) => {
    const cost = Number(f.cost) || 0;
    const tax = Number(f.tax) || 0;
    const disc = Number(f.discount) || 0;
    return cost + tax - disc;
  };

  const save = () => {
    if (!form.clientName || !form.scope) { toast.error('Client Name and Scope are required'); return; }
    const final = { ...form, finalAmount: calc(form), preparedBy: form.preparedBy || user?.name };
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? final : r);
      addAuditLog('Proposal', form.id, 'status', selected?.status, form.status, user?.name);
      toast.success('Proposal updated');
    } else {
      updated = [{ ...final, id: genId('PRO'), createdBy: user?.name, createdAt: now() }, ...records];
      toast.success('Proposal created');
    }
    ls.set('proposals', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const convertToWO = (r) => {
    const existing = ls.get('workOrders').find(w => w.proposalId === r.id);
    if (existing) { toast.warning('Work Order already exists'); navigate('/workorder'); return; }
    const wos = ls.get('workOrders');
    const newWO = { id: genId('WO'), proposalId: r.id, woType: r.workType, clientName: r.clientName, vendorId: '', vendorName: '', department: '', projectName: '', location: '', priority: 'Medium', startDate: '', endDate: '', totalValue: r.finalAmount, tax: r.tax, advance: 0, paymentTerms: r.paymentTerms, retention: 0, currency: 'INR', status: 'Draft', remarks: r.remarks, progress: 0, createdBy: user?.name, createdAt: now() };
    ls.set('workOrders', [newWO, ...wos]);
    const updated = records.map(x => x.id === r.id ? { ...x, status: 'Converted' } : x);
    ls.set('proposals', updated); setRecords(updated);
    toast.success('Converted to Work Order! Redirecting...');
    setTimeout(() => navigate('/workorder'), 1000);
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('proposals', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };
  const openDelete = (id) => { setDeleteId(id); setShowConfirm(true); };

  const filtered = records.filter(r => (!search || r.clientName?.toLowerCase().includes(search.toLowerCase()) || r.id?.toLowerCase().includes(search.toLowerCase())) && (!statusFilter || r.status === statusFilter));
  const pending = filtered.filter(r => !['Converted', 'Rejected'].includes(r.status));
  const history = filtered.filter(r => ['Converted', 'Rejected'].includes(r.status));

  return (
    <div>
      <PageHeader title="📄 Proposal / Quotation" subtitle={`${records.length} proposals`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={() => { setForm(EMPTY); setIsEdit(false); setShowForm(true); }}><Plus size={16} /> New Proposal</button></>
      } />
      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by client, proposal ID..." />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={STATUS_PROPOSAL} placeholder="All Status" />
      </div>
      <Tabs tabs={[{ key:'pending', label:'Pending', count:pending.length }, { key:'history', label:'History', count:history.length }]} active={tab} onChange={setTab} />
      {tab === 'pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Ref No</th><th>Client Name</th><th>Work Type</th><th>Estimated Cost</th><th>Prepared By</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length === 0 ? <tr><td colSpan={9}><div style={{padding:32,textAlign:'center',color:'var(--text3)'}}>No pending proposals</div></td></tr> :
                pending.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i+1}</td>
                    <td><span style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary)',fontSize:12}}>{r.id}</span></td>
                    <td style={{fontWeight:500}}>{r.clientName}</td>
                    <td>{r.workType||'—'}</td>
                    <td>₹{(Number(r.finalAmount || r.cost)||0).toLocaleString()}</td>
                    <td>{r.preparedBy||'—'}</td>
                    <td>{r.date||'—'}</td>
                    <td><StatusBadge status={r.status}/></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon primary" onClick={()=>openView(r)} title="View">👁</button>
                        <button className="btn-icon" onClick={()=>openEdit(r)} title="Edit">✏️</button>
                        <button className="btn-icon danger" onClick={()=>openDelete(r.id)} title="Delete">🗑</button>
                        {r.status !== 'Converted' && <button className="btn btn-success btn-sm" onClick={()=>convertToWO(r)}>Convert <ChevronRight size={12}/></button>}
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      ) : <HistoryTable records={history} onView={openView} />}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={isEdit ? '✏️ Edit Proposal' : '➕ New Proposal'} size="modal-lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            {isEdit && form.status !== 'Converted' && <button className="btn btn-success" onClick={() => convertToWO(form)}>Convert to WO <ChevronRight size={14}/></button>}
            <button className="btn btn-primary" onClick={save}>{isEdit ? 'Update Proposal' : 'Save Proposal'}</button>
          </>
        }
      >
        <div className="form-grid">
          <FormField label="Proposal ID"><Input value={form.id || 'Auto-generated'} disabled /></FormField>
          <FormField label="Enquiry Reference"><Input value={form.enquiryId} onChange={e=>setForm(f=>({...f,enquiryId:e.target.value}))} placeholder="ENQ reference" /></FormField>
          <FormField label="Client Name" required>
            <Select value={form.clientName} onChange={e=>setForm(f=>({...f,clientName:e.target.value}))}>
              <option value="">Select Client</option>
              {['Apex Infrastructure Ltd','Metro Builders Pvt Ltd','Horizon Projects','Skyline Corp','National Infra Co'].map(c=><option key={c}>{c}</option>)}
            </Select>
          </FormField>
          <FormField label="Work Type">
            <Select value={form.workType} onChange={e=>setForm(f=>({...f,workType:e.target.value}))}>
              <option value="">Select</option>
              {['Civil Construction','Electrical Installation','Plumbing','HVAC','Interior Design','IT Infrastructure'].map(w=><option key={w}>{w}</option>)}
            </Select>
          </FormField>
          <FormField label="Proposal Date"><Input type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))} /></FormField>
          <FormField label="Valid Till"><Input type="date" value={form.validTill} onChange={e=>setForm(f=>({...f,validTill:e.target.value}))} /></FormField>
          <FormField label="Estimated Cost (₹)"><Input type="number" value={form.cost} onChange={e=>setForm(f=>({...f,cost:e.target.value}))} /></FormField>
          <FormField label="Tax (₹)"><Input type="number" value={form.tax} onChange={e=>setForm(f=>({...f,tax:e.target.value}))} /></FormField>
          <FormField label="Discount (₹)"><Input type="number" value={form.discount} onChange={e=>setForm(f=>({...f,discount:e.target.value}))} /></FormField>
          <FormField label="Final Amount (₹)">
            <Input value={`₹ ${calc(form).toLocaleString()}`} disabled style={{ fontWeight:700, color:'var(--success)' }} />
          </FormField>
          <FormField label="Payment Terms">
            <Select value={form.paymentTerms} onChange={e=>setForm(f=>({...f,paymentTerms:e.target.value}))}>
              {['30% advance, 40% on completion, 30% after handover','50% advance, 50% on completion','Milestone-based','Net 30 days','Net 60 days'].map(t=><option key={t}>{t}</option>)}
            </Select>
          </FormField>
          <FormField label="Delivery Timeline"><Input value={form.timeline} onChange={e=>setForm(f=>({...f,timeline:e.target.value}))} placeholder="e.g. 6 months" /></FormField>
          <FormField label="Prepared By">
            <Select value={form.preparedBy} onChange={e=>setForm(f=>({...f,preparedBy:e.target.value}))}>
              <option value="">Select</option>
              {USERS.map(u=><option key={u.id}>{u.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
              {STATUS_PROPOSAL.map(s=><option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Scope Summary" full>
            <Textarea value={form.scope} onChange={e=>setForm(f=>({...f,scope:e.target.value}))} placeholder="Describe scope of work..." />
          </FormField>
          <FormField label="Remarks" full>
            <Textarea value={form.remarks} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))} rows={2} />
          </FormField>
        </div>
      </Modal>
      <ViewModal open={showView} onClose={() => setShowView(false)} title="Proposal" record={selected} />
      <ConfirmDialog open={showConfirm} onClose={() => setShowConfirm(false)} onConfirm={() => deleteRec(deleteId)} />
    </div>
  );
}
