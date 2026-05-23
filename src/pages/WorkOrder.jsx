import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, PriorityBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea, ProgressBar } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog, CLIENTS, VENDORS, USERS, DEPARTMENTS, PRIORITIES, STATUS_WO } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', proposalId:'', woType:'Construction', clientName:'', vendorId:'', vendorName:'', department:'', projectName:'', location:'', priority:'Medium', startDate:'', endDate:'', totalValue:'', tax:'', advance:'', paymentTerms:'', retention:'', currency:'INR', status:'Draft', remarks:'', progress:0 };

export default function WorkOrder() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState(() => ls.get('workOrders'));
  const [tab, setTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showView, setShowView] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [isEdit, setIsEdit] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const save = () => {
    if (!form.clientName || !form.projectName) { toast.error('Client and Project Name required'); return; }
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? { ...form } : r);
      addAuditLog('WorkOrder', form.id, 'status', selected?.status, form.status, user?.name);
      toast.success('Work Order updated');
    } else {
      updated = [{ ...form, id: genId('WO'), createdBy: user?.name, createdAt: now() }, ...records];
      toast.success('Work Order created');
    }
    ls.set('workOrders', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const createScope = (r) => {
    const u = records.map(x => x.id === r.id ? { ...x, status: 'Active' } : x);
    ls.set('workOrders', u); setRecords(u);
    toast.success('Navigating to Scope...'); setTimeout(() => navigate('/scope'), 800);
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('workOrders', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };
  const openDelete = (id) => { setDeleteId(id); setShowConfirm(true); };

  const filtered = records.filter(r =>
    (!search || r.projectName?.toLowerCase().includes(search.toLowerCase()) || r.id?.toLowerCase().includes(search.toLowerCase()) || r.clientName?.toLowerCase().includes(search.toLowerCase())) &&
    (!statusFilter || r.status === statusFilter) && (!deptFilter || r.department === deptFilter)
  );
  const pending = filtered.filter(r => !['Completed', 'Cancelled'].includes(r.status));
  const history = filtered.filter(r => ['Completed', 'Cancelled'].includes(r.status));

  return (
    <div>
      <PageHeader title="📦 Work Order Master" subtitle={`${records.length} work orders`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={() => { setForm(EMPTY); setIsEdit(false); setShowForm(true); }}><Plus size={16}/> New Work Order</button></>
      }/>
      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by WO, client, project..." />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={STATUS_WO} placeholder="All Status" />
        <FilterSelect value={deptFilter} onChange={setDeptFilter} options={DEPARTMENTS} placeholder="All Dept" />
      </div>

      {/* Summary bar */}
      <div style={{ display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' }}>
        {STATUS_WO.map(s => {
          const count = records.filter(r=>r.status===s).length;
          if (!count) return null;
          const colors = { Active:'var(--success)', Draft:'var(--text3)', 'On Hold':'var(--warning)', Completed:'var(--primary)', Cancelled:'var(--danger)', Delayed:'var(--danger)' };
          return <span key={s} className="tag" style={{ background:`${colors[s]}20`, color:colors[s] }}>{s}: {count}</span>;
        })}
      </div>

      <Tabs tabs={[{ key:'pending', label:'Active/Pending', count:pending.length }, { key:'history', label:'Completed/Cancelled', count:history.length }]} active={tab} onChange={setTab} />

      {tab === 'pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>WO No</th><th>Project</th><th>Client</th><th>Dept</th><th>Priority</th><th>Value</th><th>Progress</th><th>Start</th><th>End</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length === 0 ? <tr><td colSpan={12} style={{padding:0}}><div style={{padding:32,textAlign:'center',color:'var(--text3)'}}>No active work orders</div></td></tr> :
                pending.map((r, i) => (
                  <tr key={r.id}>
                    <td>{i+1}</td>
                    <td><span style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary)',fontSize:12}}>{r.id}</span></td>
                    <td style={{fontWeight:500}}>{r.projectName}</td>
                    <td>{r.clientName}</td>
                    <td>{r.department||'—'}</td>
                    <td>{r.priority ? <PriorityBadge priority={r.priority}/> : '—'}</td>
                    <td>₹{(r.totalValue||0).toLocaleString()}</td>
                    <td style={{minWidth:120}}>
                      <div style={{display:'flex',alignItems:'center',gap:8}}>
                        <ProgressBar value={r.progress||0} color={r.progress>=80?'var(--success)':r.progress>=50?'var(--warning)':'var(--primary)'} />
                        <span style={{fontSize:11,color:'var(--text2)',whiteSpace:'nowrap'}}>{r.progress||0}%</span>
                      </div>
                    </td>
                    <td>{r.startDate||'—'}</td><td>{r.endDate||'—'}</td>
                    <td><StatusBadge status={r.status}/></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon primary" onClick={()=>openView(r)} title="View">👁</button>
                        <button className="btn-icon" onClick={()=>openEdit(r)} title="Edit">✏️</button>
                        <button className="btn-icon danger" onClick={()=>openDelete(r.id)} title="Delete">🗑</button>
                        <button className="btn btn-success btn-sm" onClick={()=>createScope(r)}>Scope <ChevronRight size={12}/></button>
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

      <Modal open={showForm} onClose={()=>setShowForm(false)} title={isEdit?'✏️ Edit Work Order':'➕ New Work Order'} size="modal-lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button>
            <button className="btn btn-success" onClick={()=>{save();setTimeout(()=>navigate('/scope'),600)}}>Save & Create Scope <ChevronRight size={14}/></button>
            <button className="btn btn-primary" onClick={save}>{isEdit?'Update':'Save Work Order'}</button>
          </>
        }
      >
        <div className="form-grid">
          <FormField label="WO Number"><Input value={form.id||'Auto-generated'} disabled /></FormField>
          <FormField label="Proposal Reference"><Input value={form.proposalId} onChange={e=>setForm(f=>({...f,proposalId:e.target.value}))} placeholder="PRO reference" /></FormField>
          <FormField label="WO Type">
            <Select value={form.woType} onChange={e=>setForm(f=>({...f,woType:e.target.value}))}>
              {['Construction','Installation','Repair','Maintenance','Supply','Consultancy'].map(t=><option key={t}>{t}</option>)}
            </Select>
          </FormField>
          <FormField label="Client Name" required>
            <Select value={form.clientName} onChange={e=>setForm(f=>({...f,clientName:e.target.value}))}>
              <option value="">Select Client</option>
              {CLIENTS.map(c=><option key={c.id}>{c.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Vendor / Contractor">
            <Select value={form.vendorId} onChange={e=>{const v=VENDORS.find(x=>x.id===e.target.value);setForm(f=>({...f,vendorId:e.target.value,vendorName:v?.name||''}));}}>
              <option value="">Select Vendor</option>
              {VENDORS.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Department">
            <Select value={form.department} onChange={e=>setForm(f=>({...f,department:e.target.value}))}>
              <option value="">Select Dept</option>
              {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
            </Select>
          </FormField>
          <FormField label="Project Name" required><Input value={form.projectName} onChange={e=>setForm(f=>({...f,projectName:e.target.value}))} placeholder="Project name" /></FormField>
          <FormField label="Site Location"><Input value={form.location} onChange={e=>setForm(f=>({...f,location:e.target.value}))} /></FormField>
          <FormField label="Priority">
            <Select value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}>
              {['Low','Medium','High','Critical'].map(p=><option key={p}>{p}</option>)}
            </Select>
          </FormField>
          <FormField label="Currency">
            <Select value={form.currency} onChange={e=>setForm(f=>({...f,currency:e.target.value}))}>
              {['INR','USD','EUR','GBP','AED'].map(c=><option key={c}>{c}</option>)}
            </Select>
          </FormField>
          <FormField label="Start Date"><Input type="date" value={form.startDate} onChange={e=>setForm(f=>({...f,startDate:e.target.value}))} /></FormField>
          <FormField label="End Date"><Input type="date" value={form.endDate} onChange={e=>setForm(f=>({...f,endDate:e.target.value}))} /></FormField>
          <FormField label="Total Work Value (₹)"><Input type="number" value={form.totalValue} onChange={e=>setForm(f=>({...f,totalValue:Number(e.target.value)}))} /></FormField>
          <FormField label="Tax (₹)"><Input type="number" value={form.tax} onChange={e=>setForm(f=>({...f,tax:Number(e.target.value)}))} /></FormField>
          <FormField label="Advance Payment (₹)"><Input type="number" value={form.advance} onChange={e=>setForm(f=>({...f,advance:Number(e.target.value)}))} /></FormField>
          <FormField label="Retention Amount (₹)"><Input type="number" value={form.retention} onChange={e=>setForm(f=>({...f,retention:Number(e.target.value)}))} /></FormField>
          <FormField label="Payment Terms">
            <Select value={form.paymentTerms} onChange={e=>setForm(f=>({...f,paymentTerms:e.target.value}))}>
              {['30% advance, 40% on completion, 30% after handover','Milestone-based','50-50','Net 30','Net 60'].map(t=><option key={t}>{t}</option>)}
            </Select>
          </FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
              {STATUS_WO.map(s=><option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Document Uploads" full>
            <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
              {['BOQ','Drawing','Quotation','Agreement','Other'].map(d=>(
                <label key={d} className="btn btn-secondary btn-sm" style={{cursor:'pointer'}}>
                  📎 {d} <input type="file" style={{display:'none'}} onChange={()=>toast.info(`${d} file attached`)} />
                </label>
              ))}
            </div>
          </FormField>
          <FormField label="Remarks" full>
            <Textarea value={form.remarks} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))} rows={2} />
          </FormField>
        </div>
      </Modal>

      <ViewModal open={showView} onClose={()=>setShowView(false)} title="Work Order" record={selected} />
      <ConfirmDialog open={showConfirm} onClose={()=>setShowConfirm(false)} onConfirm={()=>deleteRec(deleteId)} />
    </div>
  );
}
