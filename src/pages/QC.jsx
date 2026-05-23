import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog, USERS, STATUS_QC } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', woId:'', taskId:'', taskName:'', checkedBy:'', checkDate:'', qualityStatus:'Pending', issueFound:'', correctionRequired:'No', remarks:'' };

export default function QC() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const wos = ls.get('workOrders');
  const tasks = ls.get('tasks');
  const [records, setRecords] = useState(() => ls.get('qcRecords'));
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
    if (!form.woId || !form.qualityStatus) { toast.error('Work Order and QC Status required'); return; }
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? { ...form } : r);
      addAuditLog('QC', form.id, 'qualityStatus', selected?.qualityStatus, form.qualityStatus, user?.name);
      toast.success('QC record updated');
    } else {
      updated = [{ ...form, id: genId('QC'), createdBy: user?.name, createdAt: now() }, ...records];
      toast.success('QC record created');
    }
    ls.set('qcRecords', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('qcRecords', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };
  const openDelete = (id) => { setDeleteId(id); setShowConfirm(true); };

  const filtered = records.filter(r =>
    (!search || r.taskName?.toLowerCase().includes(search.toLowerCase()) || r.id?.toLowerCase().includes(search.toLowerCase())) &&
    (!woFilter || r.woId === woFilter) && (!statusFilter || r.qualityStatus === statusFilter)
  ).map(r => ({ ...r, status: r.qualityStatus }));

  const pending = filtered.filter(r => !['Passed'].includes(r.qualityStatus));
  const history = filtered.filter(r => r.qualityStatus === 'Passed');

  const passed = records.filter(r=>r.qualityStatus==='Passed').length;
  const failed = records.filter(r=>r.qualityStatus==='Failed').length;
  const rework = records.filter(r=>r.qualityStatus==='Rework Required').length;

  return (
    <div>
      <PageHeader title="🛡️ Quality Check" subtitle={`${records.length} QC records`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={()=>{setForm(EMPTY);setIsEdit(false);setShowForm(true);}}><Plus size={16}/> New QC</button></>
      }/>
      <div style={{display:'flex',gap:12,marginBottom:20}}>
        {[{label:'Passed',val:passed,color:'var(--success)'},{label:'Failed',val:failed,color:'var(--danger)'},{label:'Rework',val:rework,color:'var(--warning)'}].map(s=>(
          <div key={s.label} className="card" style={{flex:1,padding:'14px 16px',borderLeft:`3px solid ${s.color}`}}>
            <div style={{fontSize:24,fontWeight:700,color:s.color}}>{s.val}</div>
            <div style={{fontSize:12,color:'var(--text2)'}}>{s.label}</div>
          </div>
        ))}
      </div>
      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search QC..." />
        <FilterSelect value={woFilter} onChange={setWoFilter} options={wos.map(w=>w.id)} placeholder="All WO" />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={STATUS_QC} placeholder="All Status" />
      </div>
      <Tabs tabs={[{key:'pending',label:'Pending/Failed',count:pending.length},{key:'history',label:'Passed',count:history.length}]} active={tab} onChange={setTab}/>
      {tab==='pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>QC ID</th><th>WO</th><th>Task</th><th>Checked By</th><th>Date</th><th>Issue Found</th><th>Correction</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length===0?<tr><td colSpan={10}><div style={{padding:32,textAlign:'center',color:'var(--text3)'}}>No pending QC items</div></td></tr>:
                pending.map((r,i)=>(
                  <tr key={r.id}>
                    <td>{i+1}</td>
                    <td><span style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary)',fontSize:12}}>{r.id}</span></td>
                    <td>{r.woId}</td>
                    <td>{r.taskName||'—'}</td>
                    <td>{r.checkedBy||'—'}</td>
                    <td>{r.checkDate||'—'}</td>
                    <td style={{color:'var(--danger)',fontSize:12}}>{r.issueFound||'None'}</td>
                    <td><span className={`badge ${r.correctionRequired==='Yes'?'badge-danger':'badge-success'}`}>{r.correctionRequired}</span></td>
                    <td><StatusBadge status={r.qualityStatus}/></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon primary" onClick={()=>openView(r)}>👁</button>
                        <button className="btn-icon" onClick={()=>openEdit(r)}>✏️</button>
                        <button className="btn-icon danger" onClick={()=>openDelete(r.id)}>🗑</button>
                        <button className="btn btn-success btn-sm" onClick={()=>{toast.success('Sending for Approval...');setTimeout(()=>navigate('/approval'),800)}}>Approve <ChevronRight size={12}/></button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      ) : <HistoryTable records={history} onView={openView}/>}

      <Modal open={showForm} onClose={()=>setShowForm(false)} title={isEdit?'✏️ Edit QC':'➕ New QC Check'} size="modal-lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button>
            <button className="btn btn-success" onClick={()=>{save();setTimeout(()=>navigate('/approval'),600)}}>Save & Send for Approval <ChevronRight size={14}/></button>
            <button className="btn btn-primary" onClick={save}>{isEdit?'Update QC':'Save QC'}</button>
          </>
        }
      >
        <div className="form-grid">
          <FormField label="QC ID"><Input value={form.id||'Auto-generated'} disabled/></FormField>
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
          <FormField label="Checked By">
            <Select value={form.checkedBy} onChange={e=>setForm(f=>({...f,checkedBy:e.target.value}))}>
              <option value="">Select</option>
              {USERS.map(u=><option key={u.id}>{u.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Check Date"><Input type="date" value={form.checkDate} onChange={e=>setForm(f=>({...f,checkDate:e.target.value}))}/></FormField>
          <FormField label="Quality Status">
            <Select value={form.qualityStatus} onChange={e=>setForm(f=>({...f,qualityStatus:e.target.value}))}>
              {STATUS_QC.map(s=><option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Correction Required">
            <Select value={form.correctionRequired} onChange={e=>setForm(f=>({...f,correctionRequired:e.target.value}))}>
              <option>No</option><option>Yes</option>
            </Select>
          </FormField>
          <FormField label="Photo Upload">
            <label className="btn btn-secondary btn-sm" style={{cursor:'pointer'}}>📷 Upload <input type="file" accept="image/*" style={{display:'none'}} onChange={()=>toast.info('Photo attached')}/></label>
          </FormField>
          <FormField label="Issue Found" full><Textarea value={form.issueFound} onChange={e=>setForm(f=>({...f,issueFound:e.target.value}))} placeholder="Describe issues found..." rows={2}/></FormField>
          <FormField label="Remarks" full><Textarea value={form.remarks} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))} rows={2}/></FormField>
        </div>
      </Modal>

      <ViewModal open={showView} onClose={()=>setShowView(false)} title="QC Record" record={selected}/>
      <ConfirmDialog open={showConfirm} onClose={()=>setShowConfirm(false)} onConfirm={()=>deleteRec(deleteId)}/>
    </div>
  );
}
