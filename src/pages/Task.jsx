import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, PriorityBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog, USERS, PRIORITIES, STATUS_TASK } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', woId:'', milestoneId:'', milestoneName:'', name:'', description:'', assignedTo:'', priority:'Medium', startDate:'', dueDate:'', checklist:[], status:'Pending', remarks:'' };

export default function Task() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const wos = ls.get('workOrders');
  const milestones = ls.get('milestones');
  const [records, setRecords] = useState(() => ls.get('tasks'));
  const [tab, setTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [woFilter, setWoFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showView, setShowView] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [isEdit, setIsEdit] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [checkInput, setCheckInput] = useState('');

  const addChecklist = () => {
    if (!checkInput.trim()) return;
    setForm(f => ({ ...f, checklist: [...(f.checklist||[]), checkInput.trim()] }));
    setCheckInput('');
  };
  const removeCheck = (i) => setForm(f => ({ ...f, checklist: f.checklist.filter((_,idx)=>idx!==i) }));

  const save = () => {
    if (!form.woId || !form.name) { toast.error('Work Order and Task Name required'); return; }
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? { ...form } : r);
      addAuditLog('Task', form.id, 'status', selected?.status, form.status, user?.name);
      toast.success('Task updated');
    } else {
      updated = [{ ...form, id: genId('TSK'), createdBy: user?.name, createdAt: now() }, ...records];
      toast.success('Task created');
    }
    ls.set('tasks', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const quickStatus = (id, status) => {
    const updated = records.map(r => r.id === id ? { ...r, status } : r);
    ls.set('tasks', updated); setRecords(updated);
    toast.success(`Task marked as ${status}`);
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('tasks', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r, checklist: r.checklist||[] }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };
  const openDelete = (id) => { setDeleteId(id); setShowConfirm(true); };

  const filtered = records.filter(r =>
    (!search || r.name?.toLowerCase().includes(search.toLowerCase()) || r.id?.toLowerCase().includes(search.toLowerCase())) &&
    (!woFilter || r.woId === woFilter) && (!statusFilter || r.status === statusFilter) && (!priorityFilter || r.priority === priorityFilter)
  );
  const pending = filtered.filter(r => !['Completed', 'Cancelled'].includes(r.status));
  const history = filtered.filter(r => ['Completed', 'Cancelled'].includes(r.status));

  const statusColors = { Pending:'var(--warning)', 'In Progress':'var(--primary)', Completed:'var(--success)', Hold:'var(--text3)', Cancelled:'var(--danger)' };

  return (
    <div>
      <PageHeader title="✅ Task Management" subtitle={`${records.length} tasks • ${records.filter(r=>r.status==='In Progress').length} in progress`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={()=>{setForm(EMPTY);setIsEdit(false);setShowForm(true);}}><Plus size={16}/> New Task</button></>
      }/>

      {/* Task status cards */}
      <div style={{display:'flex',gap:10,marginBottom:20,flexWrap:'wrap'}}>
        {STATUS_TASK.map(s => {
          const count = records.filter(r=>r.status===s).length;
          return (
            <div key={s} className="card" style={{flex:'1 1 100px',padding:'12px 16px',cursor:'pointer',borderLeft:`3px solid ${statusColors[s]||'var(--border)'}`}} onClick={()=>setStatusFilter(s===statusFilter?'':s)}>
              <div style={{fontSize:22,fontWeight:700,color:statusColors[s]||'var(--text)'}}>{count}</div>
              <div style={{fontSize:11,color:'var(--text2)',marginTop:2}}>{s}</div>
            </div>
          );
        })}
      </div>

      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search task..." />
        <FilterSelect value={woFilter} onChange={setWoFilter} options={wos.map(w=>w.id)} placeholder="All WO" />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={STATUS_TASK} placeholder="All Status" />
        <FilterSelect value={priorityFilter} onChange={setPriorityFilter} options={PRIORITIES} placeholder="All Priority" />
      </div>

      <Tabs tabs={[{key:'pending',label:'Active Tasks',count:pending.length},{key:'history',label:'Completed',count:history.length}]} active={tab} onChange={setTab}/>

      {tab==='pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Task ID</th><th>WO</th><th>Milestone</th><th>Task Name</th><th>Assigned To</th><th>Priority</th><th>Start</th><th>Due Date</th><th>Checklist</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length===0 ? <tr><td colSpan={12}><div style={{padding:32,textAlign:'center',color:'var(--text3)'}}>No active tasks</div></td></tr>:
                pending.map((r,i)=>(
                  <tr key={r.id}>
                    <td>{i+1}</td>
                    <td><span style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary)',fontSize:12}}>{r.id}</span></td>
                    <td>{r.woId}</td>
                    <td style={{color:'var(--text2)',fontSize:12}}>{r.milestoneName||'—'}</td>
                    <td style={{fontWeight:500}}>{r.name}</td>
                    <td>{r.assignedTo||'—'}</td>
                    <td><PriorityBadge priority={r.priority}/></td>
                    <td>{r.startDate||'—'}</td>
                    <td>{r.dueDate||'—'}</td>
                    <td>
                      <span style={{fontSize:11,color:'var(--text2)'}}>{(r.checklist||[]).length} items</span>
                    </td>
                    <td><StatusBadge status={r.status}/></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon primary" onClick={()=>openView(r)}>👁</button>
                        <button className="btn-icon" onClick={()=>openEdit(r)}>✏️</button>
                        <button className="btn-icon danger" onClick={()=>openDelete(r.id)}>🗑</button>
                        {r.status!=='Completed'&&<button className="btn btn-success btn-sm" onClick={()=>quickStatus(r.id,'Completed')}>✓ Done</button>}
                        <button className="btn btn-outline btn-sm" onClick={()=>{toast.success('Navigating to Progress...');setTimeout(()=>navigate('/progress'),600)}}>Progress <ChevronRight size={12}/></button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      ) : <HistoryTable records={history} onView={openView}/>}

      <Modal open={showForm} onClose={()=>setShowForm(false)} title={isEdit?'✏️ Edit Task':'➕ New Task'} size="modal-lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button>
            <button className="btn btn-success" onClick={()=>{save();setTimeout(()=>navigate('/progress'),600)}}>Save & Update Progress <ChevronRight size={14}/></button>
            <button className="btn btn-primary" onClick={save}>{isEdit?'Update Task':'Save Task'}</button>
          </>
        }
      >
        <div className="form-grid">
          <FormField label="Task ID"><Input value={form.id||'Auto-generated'} disabled/></FormField>
          <FormField label="Work Order" required>
            <Select value={form.woId} onChange={e=>setForm(f=>({...f,woId:e.target.value}))}>
              <option value="">Select WO</option>
              {wos.map(w=><option key={w.id} value={w.id}>{w.id} — {w.projectName}</option>)}
            </Select>
          </FormField>
          <FormField label="Milestone">
            <Select value={form.milestoneId} onChange={e=>{const m=milestones.find(x=>x.id===e.target.value);setForm(f=>({...f,milestoneId:e.target.value,milestoneName:m?.name||''}));}}>
              <option value="">Select Milestone</option>
              {milestones.filter(m=>m.woId===form.woId||!form.woId).map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Task Name" required><Input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Task name"/></FormField>
          <FormField label="Assigned To">
            <Select value={form.assignedTo} onChange={e=>setForm(f=>({...f,assignedTo:e.target.value}))}>
              <option value="">Select</option>
              {USERS.map(u=><option key={u.id}>{u.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Priority">
            <Select value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}>
              {PRIORITIES.map(p=><option key={p}>{p}</option>)}
            </Select>
          </FormField>
          <FormField label="Start Date"><Input type="date" value={form.startDate} onChange={e=>setForm(f=>({...f,startDate:e.target.value}))}/></FormField>
          <FormField label="Due Date"><Input type="date" value={form.dueDate} onChange={e=>setForm(f=>({...f,dueDate:e.target.value}))}/></FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
              {STATUS_TASK.map(s=><option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Attachments">
            <label className="btn btn-secondary btn-sm" style={{cursor:'pointer'}}>📎 Attach File <input type="file" style={{display:'none'}} onChange={()=>toast.info('File attached')}/></label>
          </FormField>
          <FormField label="Checklist" full>
            <div style={{display:'flex',gap:8,marginBottom:8}}>
              <Input value={checkInput} onChange={e=>setCheckInput(e.target.value)} placeholder="Add checklist item..." onKeyDown={e=>e.key==='Enter'&&(e.preventDefault(),addChecklist())} style={{flex:1}}/>
              <button className="btn btn-secondary" onClick={addChecklist}>+ Add</button>
            </div>
            {(form.checklist||[]).map((c,i)=>(
              <div key={i} style={{display:'flex',alignItems:'center',gap:8,padding:'4px 0'}}>
                <span style={{color:'var(--success)'}}>✓</span>
                <span style={{flex:1,fontSize:13}}>{c}</span>
                <button className="btn-icon danger" style={{padding:2}} onClick={()=>removeCheck(i)}>✕</button>
              </div>
            ))}
          </FormField>
          <FormField label="Description" full><Textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Task details..."/></FormField>
          <FormField label="Remarks" full><Textarea value={form.remarks} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))} rows={2}/></FormField>
        </div>
      </Modal>

      <ViewModal open={showView} onClose={()=>setShowView(false)} title="Task" record={selected}/>
      <ConfirmDialog open={showConfirm} onClose={()=>setShowConfirm(false)} onConfirm={()=>deleteRec(deleteId)}/>
    </div>
  );
}
