import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight, Check, X, RotateCcw } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea } from '../components/UI.jsx';
import { HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog, USERS, STATUS_APPROVAL } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const APPROVAL_TYPES = ['Payment Release Approval','Scope Change Approval','Completion Approval','Handover Approval'];
const APPROVAL_LEVELS = ['Vendor','Project Manager','Finance','Director'];
const EMPTY = { id:'', woId:'', type:'Payment Release Approval', requestedBy:'', requestedDate:'', level:'Project Manager', approverName:'', status:'Pending', remarks:'' };

export default function Approval() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const wos = ls.get('workOrders');
  const [records, setRecords] = useState(() => ls.get('approvals'));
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
    if (!form.woId || !form.type) { toast.error('Work Order and Approval Type required'); return; }
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? { ...form } : r);
      addAuditLog('Approval', form.id, 'status', selected?.status, form.status, user?.name);
      toast.success('Approval updated');
    } else {
      updated = [{ ...form, id: genId('APR'), createdBy: user?.name, createdAt: now() }, ...records];
      toast.success('Approval request created');
    }
    ls.set('approvals', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const quickAction = (id, status) => {
    const updated = records.map(r => r.id === id ? { ...r, status, updatedBy: user?.name, updatedDate: new Date().toISOString().split('T')[0] } : r);
    ls.set('approvals', updated); setRecords(updated);
    toast.success(`Request ${status}`);
    if (status === 'Approved') {
      const apr = records.find(r=>r.id===id);
      if (apr?.type === 'Handover Approval') setTimeout(()=>navigate('/handover'),800);
    }
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('approvals', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };
  const openDelete = (id) => { setDeleteId(id); setShowConfirm(true); };

  const filtered = records.filter(r =>
    (!search || r.type?.toLowerCase().includes(search.toLowerCase()) || r.id?.toLowerCase().includes(search.toLowerCase())) &&
    (!woFilter || r.woId === woFilter) && (!statusFilter || r.status === statusFilter)
  );
  const pending = filtered.filter(r => r.status === 'Pending');
  const history = filtered.filter(r => r.status !== 'Pending');

  const levelColors = { Vendor:'var(--text3)', 'Project Manager':'var(--primary)', Finance:'var(--warning)', Director:'var(--success)' };

  return (
    <div>
      <PageHeader title="🔀 Approval Workflow" subtitle={`${pending.length} pending approvals`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={()=>{setForm(EMPTY);setIsEdit(false);setShowForm(true);}}><Plus size={16}/> New Request</button></>
      }/>

      {/* Approval flow visual */}
      <div className="card" style={{marginBottom:20}}>
        <div className="card-title" style={{marginBottom:16}}>⚡ Approval Flow</div>
        <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>
          {APPROVAL_LEVELS.map((l,i)=>(
            <React.Fragment key={l}>
              <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:4}}>
                <div style={{width:48,height:48,borderRadius:'50%',background:`${levelColors[l]}20`,border:`2px solid ${levelColors[l]}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20}}>
                  {i===0?'🏢':i===1?'👷':i===2?'💰':'👔'}
                </div>
                <span style={{fontSize:11,color:'var(--text2)',textAlign:'center',maxWidth:70}}>{l}</span>
              </div>
              {i<APPROVAL_LEVELS.length-1 && <ChevronRight size={20} style={{color:'var(--text3)',flexShrink:0}}/>}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search approval..." />
        <FilterSelect value={woFilter} onChange={setWoFilter} options={wos.map(w=>w.id)} placeholder="All WO" />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={STATUS_APPROVAL} placeholder="All Status" />
      </div>

      <Tabs tabs={[{key:'pending',label:'Pending Approvals',count:pending.length},{key:'history',label:'Processed',count:history.length}]} active={tab} onChange={setTab}/>

      {tab==='pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>APR ID</th><th>WO</th><th>Type</th><th>Requested By</th><th>Date</th><th>Level</th><th>Approver</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length===0?<tr><td colSpan={10}><div style={{padding:32,textAlign:'center',color:'var(--text3)'}}>No pending approvals</div></td></tr>:
                pending.map((r,i)=>(
                  <tr key={r.id}>
                    <td>{i+1}</td>
                    <td><span style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary)',fontSize:12}}>{r.id}</span></td>
                    <td>{r.woId}</td>
                    <td><span className="tag">{r.type}</span></td>
                    <td>{r.requestedBy||'—'}</td>
                    <td>{r.requestedDate||'—'}</td>
                    <td><span style={{color:levelColors[r.level]||'var(--text2)',fontWeight:600,fontSize:12}}>{r.level}</span></td>
                    <td>{r.approverName||'—'}</td>
                    <td><StatusBadge status={r.status}/></td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn-icon primary" onClick={()=>openView(r)}>👁</button>
                        <button className="btn-icon" onClick={()=>openEdit(r)}>✏️</button>
                        <button className="btn-icon danger" onClick={()=>openDelete(r.id)}>🗑</button>
                        <button className="btn btn-success btn-sm" onClick={()=>quickAction(r.id,'Approved')} title="Approve"><Check size={12}/> Approve</button>
                        <button className="btn btn-danger btn-sm" onClick={()=>quickAction(r.id,'Rejected')} title="Reject"><X size={12}/> Reject</button>
                        <button className="btn btn-secondary btn-sm" onClick={()=>quickAction(r.id,'Sent Back')} title="Send Back"><RotateCcw size={12}/></button>
                        <button className="btn btn-outline btn-sm" onClick={()=>{toast.success('Moving to Handover...');setTimeout(()=>navigate('/handover'),800)}}>Handover <ChevronRight size={12}/></button>
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      ) : <HistoryTable records={history} onView={openView}/>}

      <Modal open={showForm} onClose={()=>setShowForm(false)} title={isEdit?'✏️ Edit Approval':'➕ New Approval Request'} size="modal-lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button>
            <button className="btn btn-success" onClick={()=>quickAction(form.id,'Approved')} disabled={!isEdit}>✓ Approve</button>
            <button className="btn btn-danger" onClick={()=>quickAction(form.id,'Rejected')} disabled={!isEdit}>✗ Reject</button>
            <button className="btn btn-primary" onClick={save}>{isEdit?'Update':'Submit Request'}</button>
          </>
        }
      >
        <div className="form-grid">
          <FormField label="Approval ID"><Input value={form.id||'Auto-generated'} disabled/></FormField>
          <FormField label="Work Order" required>
            <Select value={form.woId} onChange={e=>setForm(f=>({...f,woId:e.target.value}))}>
              <option value="">Select WO</option>
              {wos.map(w=><option key={w.id} value={w.id}>{w.id} — {w.projectName}</option>)}
            </Select>
          </FormField>
          <FormField label="Approval Type">
            <Select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>
              {APPROVAL_TYPES.map(t=><option key={t}>{t}</option>)}
            </Select>
          </FormField>
          <FormField label="Requested By">
            <Select value={form.requestedBy} onChange={e=>setForm(f=>({...f,requestedBy:e.target.value}))}>
              <option value="">{user?.name}</option>
              {USERS.map(u=><option key={u.id}>{u.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Requested Date"><Input type="date" value={form.requestedDate} onChange={e=>setForm(f=>({...f,requestedDate:e.target.value}))}/></FormField>
          <FormField label="Approval Level">
            <Select value={form.level} onChange={e=>setForm(f=>({...f,level:e.target.value}))}>
              {APPROVAL_LEVELS.map(l=><option key={l}>{l}</option>)}
            </Select>
          </FormField>
          <FormField label="Approver Name">
            <Select value={form.approverName} onChange={e=>setForm(f=>({...f,approverName:e.target.value}))}>
              <option value="">Select Approver</option>
              {USERS.map(u=><option key={u.id}>{u.name} ({u.role})</option>)}
            </Select>
          </FormField>
          <FormField label="Status">
            <Select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
              {STATUS_APPROVAL.map(s=><option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Remarks" full><Textarea value={form.remarks} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))} rows={2}/></FormField>
        </div>
      </Modal>

      <ViewModal open={showView} onClose={()=>setShowView(false)} title="Approval" record={selected}/>
      <ConfirmDialog open={showConfirm} onClose={()=>setShowConfirm(false)} onConfirm={()=>deleteRec(deleteId)}/>
    </div>
  );
}
