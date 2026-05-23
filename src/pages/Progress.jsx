import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea, ProgressBar } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog, USERS } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', woId:'', taskId:'', taskName:'', workItem:'', totalQty:'', completedQty:'', remainingQty:'', pct:0, date:'', updatedBy:'', remarks:'', status:'In Progress' };

export default function Progress() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const wos = ls.get('workOrders');
  const tasks = ls.get('tasks');
  const [records, setRecords] = useState(() => ls.get('progress'));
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

  const calcPct = (completed, total) => total > 0 ? Math.round((completed / total) * 100) : 0;

  const handleQtyChange = (field, val) => {
    const updated = { ...form, [field]: Number(val) };
    const completed = field==='completedQty' ? Number(val) : (form.completedQty||0);
    const total = field==='totalQty' ? Number(val) : (form.totalQty||0);
    const remaining = total - completed;
    updated.remainingQty = remaining < 0 ? 0 : remaining;
    updated.pct = calcPct(completed, total);
    setForm(updated);
  };

  const save = () => {
    if (!form.woId || !form.workItem) { toast.error('Work Order and Work Item required'); return; }
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? { ...form } : r);
      addAuditLog('Progress', form.id, 'pct', `${selected?.pct}%`, `${form.pct}%`, user?.name);
      toast.success('Progress updated');
    } else {
      updated = [{ ...form, id: genId('PRG'), updatedBy: form.updatedBy || user?.name, createdAt: now() }, ...records];
      toast.success('Progress logged');
    }
    // Update WO progress
    const woProgress = updated.filter(p => p.woId === form.woId);
    const avgPct = woProgress.length ? Math.round(woProgress.reduce((s,p)=>s+p.pct,0)/woProgress.length) : 0;
    const wosUpdated = ls.get('workOrders').map(w => w.id === form.woId ? { ...w, progress: avgPct } : w);
    ls.set('workOrders', wosUpdated);
    ls.set('progress', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('progress', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };
  const openDelete = (id) => { setDeleteId(id); setShowConfirm(true); };

  const filtered = records.filter(r =>
    (!search || r.taskName?.toLowerCase().includes(search.toLowerCase()) || r.workItem?.toLowerCase().includes(search.toLowerCase())) &&
    (!woFilter || r.woId === woFilter) && (!statusFilter || r.status === statusFilter)
  );
  const pending = filtered.filter(r => r.status !== 'Completed');
  const history = filtered.filter(r => r.status === 'Completed');

  return (
    <div>
      <PageHeader title="📈 Progress Tracking" subtitle={`${records.length} progress entries`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={()=>{setForm(EMPTY);setIsEdit(false);setShowForm(true);}}><Plus size={16}/> Log Progress</button></>
      }/>

      {/* WO Progress Summary */}
      <div style={{display:'flex',gap:16,marginBottom:20,flexWrap:'wrap'}}>
        {wos.filter(w=>w.status==='Active').map(w=>(
          <div key={w.id} className="card" style={{flex:'1 1 180px',padding:'14px 16px'}}>
            <div style={{fontSize:11,color:'var(--text3)'}}>{w.id}</div>
            <div style={{fontSize:13,fontWeight:600,marginBottom:8,color:'var(--text)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{w.projectName}</div>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              <ProgressBar value={w.progress||0} color={w.progress>=80?'var(--success)':w.progress>=50?'var(--warning)':'var(--primary)'}/>
              <span style={{fontSize:14,fontWeight:700,color:'var(--text)'}}>{w.progress||0}%</span>
            </div>
          </div>
        ))}
      </div>

      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search task, work item..." />
        <FilterSelect value={woFilter} onChange={setWoFilter} options={wos.map(w=>w.id)} placeholder="All WO" />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={['In Progress','Completed','Pending']} placeholder="All Status" />
      </div>

      <Tabs tabs={[{key:'pending',label:'In Progress',count:pending.length},{key:'history',label:'Completed',count:history.length}]} active={tab} onChange={setTab}/>

      {tab==='pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Progress ID</th><th>WO</th><th>Task</th><th>Work Item</th><th>Total Qty</th><th>Completed</th><th>Remaining</th><th>Progress %</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length===0 ? <tr><td colSpan={12}><div style={{padding:32,textAlign:'center',color:'var(--text3)'}}>No in-progress entries</div></td></tr>:
                pending.map((r,i)=>(
                  <tr key={r.id}>
                    <td>{i+1}</td>
                    <td><span style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary)',fontSize:12}}>{r.id}</span></td>
                    <td>{r.woId}</td>
                    <td style={{color:'var(--text2)',fontSize:12}}>{r.taskName||'—'}</td>
                    <td style={{fontWeight:500}}>{r.workItem}</td>
                    <td>{r.totalQty}</td>
                    <td style={{color:'var(--success)',fontWeight:600}}>{r.completedQty}</td>
                    <td style={{color:r.remainingQty>0?'var(--warning)':'var(--success)'}}>{r.remainingQty}</td>
                    <td style={{minWidth:120}}>
                      <div style={{display:'flex',alignItems:'center',gap:6}}>
                        <ProgressBar value={r.pct||0} color={r.pct===100?'var(--success)':r.pct>60?'var(--warning)':'var(--primary)'}/>
                        <span style={{fontSize:11,fontWeight:600}}>{r.pct||0}%</span>
                      </div>
                    </td>
                    <td>{r.date||'—'}</td>
                    <td><StatusBadge status={r.status}/></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon primary" onClick={()=>openView(r)}>👁</button>
                        <button className="btn-icon" onClick={()=>openEdit(r)}>✏️</button>
                        <button className="btn-icon danger" onClick={()=>openDelete(r.id)}>🗑</button>
                        <button className="btn btn-success btn-sm" onClick={()=>{toast.success('Sending to Payment...');setTimeout(()=>navigate('/payment'),800)}}>Payment <ChevronRight size={12}/></button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      ) : <HistoryTable records={history} onView={openView}/>}

      <Modal open={showForm} onClose={()=>setShowForm(false)} title={isEdit?'✏️ Update Progress':'➕ Log Progress'} size="modal-lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button>
            <button className="btn btn-success" onClick={()=>{save();setTimeout(()=>navigate('/payment'),600)}}>Save & Send to Payment <ChevronRight size={14}/></button>
            <button className="btn btn-primary" onClick={save}>{isEdit?'Update Progress':'Save Progress'}</button>
          </>
        }
      >
        <div className="form-grid">
          <FormField label="Progress ID"><Input value={form.id||'Auto-generated'} disabled/></FormField>
          <FormField label="Work Order" required>
            <Select value={form.woId} onChange={e=>setForm(f=>({...f,woId:e.target.value}))}>
              <option value="">Select WO</option>
              {wos.map(w=><option key={w.id} value={w.id}>{w.id} — {w.projectName}</option>)}
            </Select>
          </FormField>
          <FormField label="Task">
            <Select value={form.taskId} onChange={e=>{const t=tasks.find(x=>x.id===e.target.value);setForm(f=>({...f,taskId:e.target.value,taskName:t?.name||''}));}}>
              <option value="">Select Task</option>
              {tasks.filter(t=>t.woId===form.woId||!form.woId).map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Work Item" required><Input value={form.workItem} onChange={e=>setForm(f=>({...f,workItem:e.target.value}))} placeholder="Describe work done"/></FormField>
          <FormField label="Total Quantity"><Input type="number" value={form.totalQty} onChange={e=>handleQtyChange('totalQty',e.target.value)}/></FormField>
          <FormField label="Completed Quantity"><Input type="number" value={form.completedQty} onChange={e=>handleQtyChange('completedQty',e.target.value)}/></FormField>
          <FormField label="Remaining Quantity"><Input value={form.remainingQty} disabled style={{color:'var(--warning)'}}/></FormField>
          <FormField label="Progress % (Auto-calculated)">
            <div style={{display:'flex',alignItems:'center',gap:12}}>
              <Input value={`${form.pct||0}%`} disabled style={{fontWeight:700,color:'var(--primary)',width:80}}/>
              <div style={{flex:1}}><ProgressBar value={form.pct||0} color={form.pct===100?'var(--success)':'var(--primary)'}/></div>
            </div>
          </FormField>
          <FormField label="Progress Date"><Input type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/></FormField>
          <FormField label="Updated By">
            <Select value={form.updatedBy} onChange={e=>setForm(f=>({...f,updatedBy:e.target.value}))}>
              <option value="">{user?.name || 'Current User'}</option>
              {USERS.map(u=><option key={u.id}>{u.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
              {['In Progress','Completed','Pending','On Hold'].map(s=><option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Photo Upload">
            <label className="btn btn-secondary btn-sm" style={{cursor:'pointer'}}>📷 Upload Photo <input type="file" accept="image/*" style={{display:'none'}} onChange={()=>toast.info('Photo attached')}/></label>
          </FormField>
          <FormField label="Remarks" full><Textarea value={form.remarks} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))} rows={2}/></FormField>
        </div>
      </Modal>

      <ViewModal open={showView} onClose={()=>setShowView(false)} title="Progress" record={selected}/>
      <ConfirmDialog open={showConfirm} onClose={()=>setShowConfirm(false)} onConfirm={()=>deleteRec(deleteId)}/>
    </div>
  );
}
