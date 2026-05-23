import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea, ProgressBar } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', woId:'', scopeName:'', description:'', qty:'', unit:'SQM', cost:'', status:'Pending', completion:0, remarks:'' };
const UNITS = ['SQM','SFT','CUM','RMT','LS','NOS','KG','MT','LTR'];
const STATUSES = ['Pending','In Progress','Completed','On Hold','Cancelled'];

export default function Scope() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const wos = ls.get('workOrders');
  const [records, setRecords] = useState(() => ls.get('scopes'));
  const [tab, setTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [woFilter, setWoFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showView, setShowView] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [isEdit, setIsEdit] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const calcCompletion = (records) => {
    const completed = records.filter(r => r.status === 'Completed').length;
    return records.length ? Math.round((completed / records.length) * 100) : 0;
  };

  const save = () => {
    if (!form.woId || !form.scopeName) { toast.error('Work Order and Scope Name required'); return; }
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? { ...form, completion: Number(form.completion) } : r);
      addAuditLog('Scope', form.id, 'status', selected?.status, form.status, user?.name);
      toast.success('Scope updated');
    } else {
      updated = [{ ...form, id: genId('SC'), completion: Number(form.completion)||0, createdBy: user?.name, createdAt: now() }, ...records];
      toast.success('Scope created');
    }
    // Update WO progress
    const woScopes = updated.filter(s => s.woId === form.woId);
    const pct = calcCompletion(woScopes);
    const wosUpdated = ls.get('workOrders').map(w => w.id === form.woId ? { ...w, progress: pct } : w);
    ls.set('workOrders', wosUpdated);
    ls.set('scopes', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('scopes', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };
  const openDelete = (id) => { setDeleteId(id); setShowConfirm(true); };

  const filtered = records.filter(r =>
    (!search || r.scopeName?.toLowerCase().includes(search.toLowerCase()) || r.id?.toLowerCase().includes(search.toLowerCase())) &&
    (!woFilter || r.woId === woFilter) && (!statusFilter || r.status === statusFilter)
  );
  const pending = filtered.filter(r => !['Completed', 'Cancelled'].includes(r.status));
  const history = filtered.filter(r => ['Completed', 'Cancelled'].includes(r.status));
  const overallPct = calcCompletion(records);

  return (
    <div>
      <PageHeader title="🗂️ Scope & Deliverables" subtitle={`${records.length} scope items • Overall: ${overallPct}% complete`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={()=>{setForm(EMPTY);setIsEdit(false);setShowForm(true);}}><Plus size={16}/> Add Scope</button></>
      }/>

      {/* WO Summary */}
      <div style={{display:'flex',gap:16,marginBottom:20,flexWrap:'wrap'}}>
        {wos.map(w => {
          const woScopes = records.filter(s => s.woId === w.id);
          if (!woScopes.length) return null;
          const pct = calcCompletion(woScopes);
          return (
            <div key={w.id} className="card" style={{flex:'1 1 200px',padding:'14px 16px'}}>
              <div style={{fontSize:11,color:'var(--text3)',marginBottom:4}}>{w.id}</div>
              <div style={{fontSize:13,fontWeight:600,marginBottom:8,color:'var(--text)'}}>{w.projectName}</div>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                <ProgressBar value={pct} color={pct===100?'var(--success)':pct>50?'var(--warning)':'var(--primary)'} />
                <span style={{fontSize:12,fontWeight:700,color:'var(--text2)'}}>{pct}%</span>
              </div>
              <div style={{fontSize:11,color:'var(--text3)',marginTop:4}}>{woScopes.length} scopes</div>
            </div>
          );
        })}
      </div>

      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search scope..." />
        <FilterSelect value={woFilter} onChange={setWoFilter} options={wos.map(w=>w.id)} placeholder="All WO" />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={STATUSES} placeholder="All Status" />
      </div>

      <Tabs tabs={[{key:'pending',label:'Active Scopes',count:pending.length},{key:'history',label:'Completed',count:history.length}]} active={tab} onChange={setTab}/>

      {tab==='pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Scope ID</th><th>Work Order</th><th>Scope Name</th><th>Qty</th><th>Unit</th><th>Cost (₹)</th><th>Completion</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length === 0 ? <tr><td colSpan={10} style={{padding:0}}><div style={{padding:32,textAlign:'center',color:'var(--text3)'}}>No active scopes</div></td></tr> :
                pending.map((r,i)=>(
                  <tr key={r.id}>
                    <td>{i+1}</td>
                    <td><span style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary)',fontSize:12}}>{r.id}</span></td>
                    <td>{r.woId}</td>
                    <td style={{fontWeight:500}}>{r.scopeName}</td>
                    <td>{r.qty}</td>
                    <td><span className="tag">{r.unit}</span></td>
                    <td>₹{(r.cost||0).toLocaleString()}</td>
                    <td style={{minWidth:120}}>
                      <div style={{display:'flex',alignItems:'center',gap:6}}>
                        <ProgressBar value={r.completion||0} color={r.completion===100?'var(--success)':'var(--primary)'}/>
                        <span style={{fontSize:11}}>{r.completion||0}%</span>
                      </div>
                    </td>
                    <td><StatusBadge status={r.status}/></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon primary" onClick={()=>openView(r)}>👁</button>
                        <button className="btn-icon" onClick={()=>openEdit(r)}>✏️</button>
                        <button className="btn-icon danger" onClick={()=>openDelete(r.id)}>🗑</button>
                        <button className="btn btn-success btn-sm" onClick={()=>{toast.success('Creating milestone...');setTimeout(()=>navigate('/boq'),800)}}>Milestone <ChevronRight size={12}/></button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      ) : <HistoryTable records={history} onView={openView}/>}

      <Modal open={showForm} onClose={()=>setShowForm(false)} title={isEdit?'✏️ Edit Scope':'➕ Add Scope'} size="modal-lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button>
            <button className="btn btn-success" onClick={()=>{save();setTimeout(()=>navigate('/boq'),600)}}>Save & Create Milestone <ChevronRight size={14}/></button>
            <button className="btn btn-primary" onClick={save}>{isEdit?'Update':'Save Scope'}</button>
          </>
        }
      >
        <div className="form-grid">
          <FormField label="Scope ID"><Input value={form.id||'Auto-generated'} disabled/></FormField>
          <FormField label="Work Order" required>
            <Select value={form.woId} onChange={e=>setForm(f=>({...f,woId:e.target.value}))}>
              <option value="">Select Work Order</option>
              {wos.map(w=><option key={w.id} value={w.id}>{w.id} — {w.projectName}</option>)}
            </Select>
          </FormField>
          <FormField label="Scope Name" required><Input value={form.scopeName} onChange={e=>setForm(f=>({...f,scopeName:e.target.value}))} placeholder="e.g. Foundation Work"/></FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
              {STATUSES.map(s=><option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Quantity"><Input type="number" value={form.qty} onChange={e=>setForm(f=>({...f,qty:e.target.value}))}/></FormField>
          <FormField label="Unit">
            <Select value={form.unit} onChange={e=>setForm(f=>({...f,unit:e.target.value}))}>
              {UNITS.map(u=><option key={u}>{u}</option>)}
            </Select>
          </FormField>
          <FormField label="Cost (₹)"><Input type="number" value={form.cost} onChange={e=>setForm(f=>({...f,cost:Number(e.target.value)}))}/></FormField>
          <FormField label={`Completion % (Formula: Completed/Total × 100)`}>
            <Input type="number" min={0} max={100} value={form.completion} onChange={e=>setForm(f=>({...f,completion:Number(e.target.value)}))}/>
          </FormField>
          <FormField label="Description" full><Textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Detailed scope description..."/></FormField>
          <FormField label="Remarks" full><Textarea value={form.remarks} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))} rows={2}/></FormField>
        </div>
      </Modal>

      <ViewModal open={showView} onClose={()=>setShowView(false)} title="Scope" record={selected}/>
      <ConfirmDialog open={showConfirm} onClose={()=>setShowConfirm(false)} onConfirm={()=>deleteRec(deleteId)}/>
    </div>
  );
}
