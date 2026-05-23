import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea, ProgressBar } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog, USERS } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', woId:'', scopeName:'', name:'', startDate:'', endDate:'', dependency:'', responsible:'', weightage:'', completion:0, status:'Pending', remarks:'' };
const STATUSES = ['Pending','In Progress','Completed','On Hold','Cancelled'];

export default function BOQ() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const wos = ls.get('workOrders');
  const scopes = ls.get('scopes');
  const [records, setRecords] = useState(() => ls.get('milestones'));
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

  const save = () => {
    if (!form.woId || !form.name) { toast.error('Work Order and Milestone Name required'); return; }
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? { ...form, completion: Number(form.completion) } : r);
      addAuditLog('Milestone', form.id, 'status', selected?.status, form.status, user?.name);
      toast.success('Milestone updated');
    } else {
      updated = [{ ...form, id: genId('MS'), completion: Number(form.completion)||0, createdBy: user?.name, createdAt: now() }, ...records];
      toast.success('Milestone created');
    }
    ls.set('milestones', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('milestones', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };
  const openDelete = (id) => { setDeleteId(id); setShowConfirm(true); };

  const filtered = records.filter(r =>
    (!search || r.name?.toLowerCase().includes(search.toLowerCase()) || r.id?.toLowerCase().includes(search.toLowerCase())) &&
    (!woFilter || r.woId === woFilter) && (!statusFilter || r.status === statusFilter)
  );
  const pending = filtered.filter(r => !['Completed', 'Cancelled'].includes(r.status));
  const history = filtered.filter(r => ['Completed', 'Cancelled'].includes(r.status));

  const getGanttColor = (r) => {
    if (r.status === 'Completed') return 'var(--success)';
    if (r.status === 'In Progress') return 'var(--primary)';
    if (r.status === 'On Hold') return 'var(--warning)';
    return 'var(--text3)';
  };

  return (
    <div>
      <PageHeader title="📊 BOQ / Milestones" subtitle={`${records.length} milestones`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={()=>{setForm(EMPTY);setIsEdit(false);setShowForm(true);}}><Plus size={16}/> Add Milestone</button></>
      }/>

      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search milestone..." />
        <FilterSelect value={woFilter} onChange={setWoFilter} options={wos.map(w=>w.id)} placeholder="All WO" />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={STATUSES} placeholder="All Status" />
      </div>

      {/* Mini Gantt overview */}
      {records.length > 0 && (
        <div className="card" style={{marginBottom:20}}>
          <div className="card-header"><span className="card-title">📅 Milestone Overview</span></div>
          {records.slice(0,6).map(r => (
            <div key={r.id} className="overview-row">
              <div className="overview-name" title={r.name}>{r.name}</div>
              <div className="overview-progress">
                <div style={{display:'flex',alignItems:'center',gap:8}}>
                  <ProgressBar value={r.completion||0} color={getGanttColor(r)}/>
                  <span style={{fontSize:11,color:'var(--text2)',whiteSpace:'nowrap'}}>{r.completion||0}%</span>
                </div>
              </div>
              <div className="overview-status"><StatusBadge status={r.status}/></div>
              <div className="overview-date">{r.endDate||'—'}</div>
            </div>
          ))}
        </div>
      )}

      <Tabs tabs={[{key:'pending',label:'Active Milestones',count:pending.length},{key:'history',label:'Completed',count:history.length}]} active={tab} onChange={setTab}/>

      {tab==='pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>MS ID</th><th>WO</th><th>Scope</th><th>Milestone</th><th>Responsible</th><th>Weight%</th><th>Start</th><th>End</th><th>Progress</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length===0 ? <tr><td colSpan={12}><div style={{padding:32,textAlign:'center',color:'var(--text3)'}}>No active milestones</div></td></tr>:
                pending.map((r,i)=>(
                  <tr key={r.id}>
                    <td>{i+1}</td>
                    <td><span style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary)',fontSize:12}}>{r.id}</span></td>
                    <td>{r.woId}</td>
                    <td style={{color:'var(--text2)',fontSize:12}}>{r.scopeName||'—'}</td>
                    <td style={{fontWeight:500}}>{r.name}</td>
                    <td>{r.responsible||'—'}</td>
                    <td>{r.weightage||0}%</td>
                    <td>{r.startDate||'—'}</td>
                    <td>{r.endDate||'—'}</td>
                    <td style={{minWidth:120}}>
                      <div style={{display:'flex',alignItems:'center',gap:6}}>
                        <ProgressBar value={r.completion||0} color={getGanttColor(r)}/>
                        <span style={{fontSize:11}}>{r.completion||0}%</span>
                      </div>
                    </td>
                    <td><StatusBadge status={r.status}/></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon primary" onClick={()=>openView(r)}>👁</button>
                        <button className="btn-icon" onClick={()=>openEdit(r)}>✏️</button>
                        <button className="btn-icon danger" onClick={()=>openDelete(r.id)}>🗑</button>
                        <button className="btn btn-success btn-sm" onClick={()=>{toast.success('Creating tasks...');setTimeout(()=>navigate('/task'),800)}}>Tasks <ChevronRight size={12}/></button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      ) : <HistoryTable records={history} onView={openView}/>}

      <Modal open={showForm} onClose={()=>setShowForm(false)} title={isEdit?'✏️ Edit Milestone':'➕ New Milestone'} size="modal-lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button>
            <button className="btn btn-success" onClick={()=>{save();setTimeout(()=>navigate('/task'),600)}}>Save & Create Task <ChevronRight size={14}/></button>
            <button className="btn btn-primary" onClick={save}>{isEdit?'Update':'Save Milestone'}</button>
          </>
        }
      >
        <div className="form-grid">
          <FormField label="Milestone ID"><Input value={form.id||'Auto-generated'} disabled/></FormField>
          <FormField label="Work Order" required>
            <Select value={form.woId} onChange={e=>setForm(f=>({...f,woId:e.target.value}))}>
              <option value="">Select WO</option>
              {wos.map(w=><option key={w.id} value={w.id}>{w.id} — {w.projectName}</option>)}
            </Select>
          </FormField>
          <FormField label="Scope">
            <Select value={form.scopeName} onChange={e=>setForm(f=>({...f,scopeName:e.target.value}))}>
              <option value="">Select Scope</option>
              {scopes.filter(s=>s.woId===form.woId||!form.woId).map(s=><option key={s.id}>{s.scopeName}</option>)}
            </Select>
          </FormField>
          <FormField label="Milestone Name" required><Input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Milestone name"/></FormField>
          <FormField label="Start Date"><Input type="date" value={form.startDate} onChange={e=>setForm(f=>({...f,startDate:e.target.value}))}/></FormField>
          <FormField label="End Date"><Input type="date" value={form.endDate} onChange={e=>setForm(f=>({...f,endDate:e.target.value}))}/></FormField>
          <FormField label="Dependency (Milestone ID)"><Input value={form.dependency} onChange={e=>setForm(f=>({...f,dependency:e.target.value}))} placeholder="e.g. MS001"/></FormField>
          <FormField label="Responsible Person">
            <Select value={form.responsible} onChange={e=>setForm(f=>({...f,responsible:e.target.value}))}>
              <option value="">Select</option>
              {USERS.map(u=><option key={u.id}>{u.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Weightage (%)"><Input type="number" min={0} max={100} value={form.weightage} onChange={e=>setForm(f=>({...f,weightage:e.target.value}))}/></FormField>
          <FormField label="Completion (%)"><Input type="number" min={0} max={100} value={form.completion} onChange={e=>setForm(f=>({...f,completion:e.target.value}))}/></FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
              {STATUSES.map(s=><option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Remarks" full><Textarea value={form.remarks} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))} rows={2}/></FormField>
        </div>
      </Modal>

      <ViewModal open={showView} onClose={()=>setShowView(false)} title="Milestone" record={selected}/>
      <ConfirmDialog open={showConfirm} onClose={()=>setShowConfirm(false)} onConfirm={()=>deleteRec(deleteId)}/>
    </div>
  );
}
