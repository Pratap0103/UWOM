import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, ChevronRight, AlertTriangle } from 'lucide-react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, SearchBar, FilterSelect, Tabs, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea } from '../components/UI.jsx';
import { PendingTable, HistoryTable, ViewModal } from '../components/Module.jsx';
import { ls, genId, now, addAuditLog, STATUS_PAYMENT } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';

const EMPTY = { id:'', woId:'', totalValue:'', advancePaid:'', currentPaid:'', remaining:'', invoiceNo:'', invoiceDate:'', dueDate:'', mode:'Bank Transfer', paymentStatus:'Pending', remarks:'' };

export default function Payment() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const wos = ls.get('workOrders');
  const [records, setRecords] = useState(() => ls.get('payments'));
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

  const calcRemaining = (f) => {
    const total = Number(f.totalValue)||0;
    const adv = Number(f.advancePaid)||0;
    const curr = Number(f.currentPaid)||0;
    return total - adv - curr;
  };

  const getWoProgress = (woId) => {
    const prg = ls.get('progress').filter(p=>p.woId===woId);
    return prg.length ? Math.round(prg.reduce((s,p)=>s+p.pct,0)/prg.length) : 0;
  };

  const getWarning = (r) => {
    const wo = wos.find(w=>w.id===r.woId);
    const progressPct = wo?.progress || 0;
    const paid = (Number(r.advancePaid)||0) + (Number(r.currentPaid)||0);
    const total = Number(r.totalValue)||0;
    const paymentPct = total ? Math.round((paid/total)*100) : 0;
    if (paymentPct > progressPct + 10) return '⚠ Payment is higher than actual progress';
    if (progressPct > paymentPct + 20) return '⚠ Payment collection pending';
    return null;
  };

  const save = () => {
    if (!form.woId) { toast.error('Work Order required'); return; }
    const remaining = calcRemaining(form);
    const final = { ...form, remaining };
    let updated;
    if (isEdit) {
      updated = records.map(r => r.id === form.id ? final : r);
      addAuditLog('Payment', form.id, 'paymentStatus', selected?.paymentStatus, form.paymentStatus, user?.name);
      toast.success('Payment updated');
    } else {
      updated = [{ ...final, id: genId('PAY'), createdBy: user?.name, createdAt: now() }, ...records];
      toast.success('Payment record created');
    }
    ls.set('payments', updated); setRecords(updated); setShowForm(false); setForm(EMPTY);
  };

  const deleteRec = (id) => { const u = records.filter(r => r.id !== id); ls.set('payments', u); setRecords(u); toast.success('Deleted'); };
  const openEdit = (r) => { setForm({ ...r }); setIsEdit(true); setSelected(r); setShowForm(true); };
  const openView = (r) => { setSelected(r); setShowView(true); };
  const openDelete = (id) => { setDeleteId(id); setShowConfirm(true); };

  const filtered = records.filter(r =>
    (!search || r.invoiceNo?.toLowerCase().includes(search.toLowerCase()) || r.woId?.toLowerCase().includes(search.toLowerCase())) &&
    (!woFilter || r.woId === woFilter) && (!statusFilter || r.paymentStatus === statusFilter)
  );
  const pending = filtered.filter(r => !['Paid'].includes(r.paymentStatus));
  const history = filtered.filter(r => r.paymentStatus === 'Paid');

  const totalReceivable = records.reduce((s,r)=>s+(Number(r.totalValue)||0),0);
  const totalReceived = records.reduce((s,r)=>s+(Number(r.advancePaid)||0)+(Number(r.currentPaid)||0),0);
  const totalPending = records.reduce((s,r)=>s+(Number(r.remaining)||0),0);

  return (
    <div>
      <PageHeader title="💳 Payment Tracking" subtitle={`${records.length} payment records`} actions={
        <><ExportBtn /><PrintBtn /><button className="btn btn-primary" onClick={()=>{setForm(EMPTY);setIsEdit(false);setShowForm(true);}}><Plus size={16}/> Add Payment</button></>
      }/>

      {/* Summary cards */}
      <div className="cards-grid-3">
        <div className="stat-card">
          <div className="stat-icon" style={{background:'var(--primary)20'}}><span style={{fontSize:22}}>💰</span></div>
          <div><div className="stat-value">₹{(totalReceivable/1000000).toFixed(1)}M</div><div className="stat-label">Total Receivable</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'var(--success)20'}}><span style={{fontSize:22}}>✅</span></div>
          <div><div className="stat-value" style={{color:'var(--success)'}}>₹{(totalReceived/1000000).toFixed(1)}M</div><div className="stat-label">Total Received</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'var(--danger)20'}}><span style={{fontSize:22}}>⏳</span></div>
          <div><div className="stat-value" style={{color:'var(--danger)'}}>₹{(totalPending/1000000).toFixed(1)}M</div><div className="stat-label">Total Pending</div></div>
        </div>
      </div>

      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by invoice, WO..." />
        <FilterSelect value={woFilter} onChange={setWoFilter} options={wos.map(w=>w.id)} placeholder="All WO" />
        <FilterSelect value={statusFilter} onChange={setStatusFilter} options={STATUS_PAYMENT} placeholder="All Status" />
      </div>

      <Tabs tabs={[{key:'pending',label:'Pending/Due',count:pending.length},{key:'history',label:'Paid',count:history.length}]} active={tab} onChange={setTab}/>

      {tab==='pending' ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Pay ID</th><th>WO</th><th>Invoice</th><th>Total Value</th><th>Advance</th><th>Paid</th><th>Remaining</th><th>Due Date</th><th>Mode</th><th>Status</th><th>Warning</th><th>Actions</th></tr></thead>
            <tbody>
              {pending.length===0 ? <tr><td colSpan={13}><div style={{padding:32,textAlign:'center',color:'var(--text3)'}}>No pending payments</div></td></tr>:
                pending.map((r,i)=>{
                  const warn = getWarning(r);
                  return (
                    <tr key={r.id}>
                      <td>{i+1}</td>
                      <td><span style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary)',fontSize:12}}>{r.id}</span></td>
                      <td>{r.woId}</td>
                      <td>{r.invoiceNo||'—'}</td>
                      <td>₹{(r.totalValue||0).toLocaleString()}</td>
                      <td style={{color:'var(--success)'}}>₹{(r.advancePaid||0).toLocaleString()}</td>
                      <td style={{color:'var(--info)'}}>₹{(r.currentPaid||0).toLocaleString()}</td>
                      <td style={{color:'var(--danger)',fontWeight:600}}>₹{(r.remaining||calcRemaining(r)).toLocaleString()}</td>
                      <td>{r.dueDate||'—'}</td>
                      <td><span className="tag">{r.mode}</span></td>
                      <td><StatusBadge status={r.paymentStatus}/></td>
                      <td>{warn && <span style={{fontSize:11,color:'var(--warning)',display:'flex',alignItems:'center',gap:4}}><AlertTriangle size={12}/>{warn}</span>}</td>
                      <td>
                        <div className="actions-cell">
                          <button className="btn-icon primary" onClick={()=>openView(r)}>👁</button>
                          <button className="btn-icon" onClick={()=>openEdit(r)}>✏️</button>
                          <button className="btn-icon danger" onClick={()=>openDelete(r.id)}>🗑</button>
                          <button className="btn btn-success btn-sm" onClick={()=>{toast.success('Sending for Approval...');setTimeout(()=>navigate('/approval'),800)}}>Approve <ChevronRight size={12}/></button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              }
            </tbody>
          </table>
        </div>
      ) : <HistoryTable records={history} onView={openView}/>}

      <Modal open={showForm} onClose={()=>setShowForm(false)} title={isEdit?'✏️ Edit Payment':'➕ New Payment'} size="modal-lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button>
            <button className="btn btn-success" onClick={()=>{save();setTimeout(()=>navigate('/approval'),600)}}>Save & Send for Approval <ChevronRight size={14}/></button>
            <button className="btn btn-primary" onClick={save}>{isEdit?'Update Payment':'Save Payment'}</button>
          </>
        }
      >
        <div className="form-grid">
          <FormField label="Payment ID"><Input value={form.id||'Auto-generated'} disabled/></FormField>
          <FormField label="Work Order" required>
            <Select value={form.woId} onChange={e=>setForm(f=>({...f,woId:e.target.value}))}>
              <option value="">Select WO</option>
              {wos.map(w=><option key={w.id} value={w.id}>{w.id} — {w.projectName}</option>)}
            </Select>
          </FormField>
          <FormField label="Invoice Number"><Input value={form.invoiceNo} onChange={e=>setForm(f=>({...f,invoiceNo:e.target.value}))} placeholder="INV-2024-001"/></FormField>
          <FormField label="Invoice Date"><Input type="date" value={form.invoiceDate} onChange={e=>setForm(f=>({...f,invoiceDate:e.target.value}))}/></FormField>
          <FormField label="Due Date"><Input type="date" value={form.dueDate} onChange={e=>setForm(f=>({...f,dueDate:e.target.value}))}/></FormField>
          <FormField label="Payment Mode">
            <Select value={form.mode} onChange={e=>setForm(f=>({...f,mode:e.target.value}))}>
              {['Bank Transfer','Cheque','Cash','UPI','NEFT','RTGS','DD'].map(m=><option key={m}>{m}</option>)}
            </Select>
          </FormField>
          <FormField label="Total Value (₹)"><Input type="number" value={form.totalValue} onChange={e=>setForm(f=>({...f,totalValue:e.target.value}))}/></FormField>
          <FormField label="Advance Paid (₹)"><Input type="number" value={form.advancePaid} onChange={e=>setForm(f=>({...f,advancePaid:e.target.value}))}/></FormField>
          <FormField label="Current Payment (₹)"><Input type="number" value={form.currentPaid} onChange={e=>setForm(f=>({...f,currentPaid:e.target.value}))}/></FormField>
          <FormField label="Remaining (Auto)">
            <Input value={`₹ ${calcRemaining(form).toLocaleString()}`} disabled style={{fontWeight:700,color:calcRemaining(form)>0?'var(--danger)':'var(--success)'}}/> 
          </FormField>
          <FormField label="Payment Status">
            <Select value={form.paymentStatus} onChange={e=>setForm(f=>({...f,paymentStatus:e.target.value}))}>
              {STATUS_PAYMENT.map(s=><option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Remarks" full><Textarea value={form.remarks} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))} rows={2}/></FormField>
        </div>
        {form.woId && (() => {
          const warn = getWarning(form);
          return warn ? <div style={{marginTop:12,padding:'10px 14px',background:'rgba(245,158,11,0.1)',borderRadius:'var(--radius-sm)',border:'1px solid rgba(245,158,11,0.3)',display:'flex',alignItems:'center',gap:8,color:'var(--warning)',fontSize:13}}><AlertTriangle size={16}/>{warn}</div> : null;
        })()}
      </Modal>

      <ViewModal open={showView} onClose={()=>setShowView(false)} title="Payment" record={selected}/>
      <ConfirmDialog open={showConfirm} onClose={()=>setShowConfirm(false)} onConfirm={()=>deleteRec(deleteId)}/>
    </div>
  );
}
