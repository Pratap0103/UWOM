// Users, Clients, Vendors, Notifications, Settings pages
import React, { useState } from 'react';
import { PageHeader, Modal, ConfirmDialog, StatusBadge, SearchBar, ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea } from '../components/UI.jsx';
import { ViewModal } from '../components/Module.jsx';
import { ls, genId, now, CLIENTS, VENDORS, USERS } from '../data.js';
import { useAuth, useTheme } from '../context/AppContext.jsx';
import { Plus, Trash2, Edit2, Eye, Bell, BellOff } from 'lucide-react';

// ===== USERS PAGE =====
export function UsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState(() => ls.get('userRoles').length ? ls.get('userRoles') : USERS.map(u => ({ ...u })));
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', role:'Site Engineer', email:'', department:'', avatar:'' });
  const [isEdit, setIsEdit] = useState(false);
  const [showView, setShowView] = useState(false);
  const [selected, setSelected] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const roleAccess = {
    Director: 'Full access to all modules',
    Admin: 'Master + Work Order access',
    'Project Manager': 'Scope, Milestone, Task, Progress',
    'Site Engineer': 'Task and Progress access',
    Finance: 'Payment and Approval access',
    Vendor: 'Assigned Work and Payment access',
  };

  const save = () => {
    if (!form.name || !form.email) { toast.error('Name and email required'); return; }
    const avatar = form.name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2);
    let updated;
    if (isEdit) {
      updated = users.map(u => u.id === form.id ? { ...form, avatar } : u);
      toast.success('User updated');
    } else {
      updated = [...users, { ...form, id: genId('U'), avatar, password: 'user123', createdAt: now() }];
      toast.success('User added');
    }
    ls.set('userRoles', updated); setUsers(updated); setShowForm(false);
  };

  const deleteUser = (id) => {
    const u = users.filter(x => x.id !== id);
    ls.set('userRoles', u); setUsers(u); toast.success('User removed');
  };

  const filtered = users.filter(u => !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.role?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <PageHeader title="👥 User Role Management" subtitle={`${users.length} users`} actions={
        <><ExportBtn /><button className="btn btn-primary" onClick={() => { setForm({ name:'', role:'Site Engineer', email:'', department:'' }); setIsEdit(false); setShowForm(true); }}><Plus size={16}/> Add User</button></>
      }/>
      <div className="toolbar">
        <SearchBar value={search} onChange={setSearch} placeholder="Search users..." />
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Avatar</th><th>Name</th><th>Role</th><th>Email</th><th>Department</th><th>Access Level</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map((u, i) => (
              <tr key={u.id}>
                <td>{i+1}</td>
                <td><div style={{ width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,var(--primary),var(--secondary))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,color:'#fff' }}>{u.avatar}</div></td>
                <td style={{ fontWeight:600 }}>{u.name}</td>
                <td><span className="badge badge-primary">{u.role}</span></td>
                <td>{u.email}</td>
                <td>{u.department}</td>
                <td style={{ fontSize:11,color:'var(--text2)',maxWidth:200 }}>{roleAccess[u.role]||'Custom access'}</td>
                <td>
                  <div className="actions-cell">
                    <button className="btn-icon primary" onClick={() => { setSelected(u); setShowView(true); }}>👁</button>
                    <button className="btn-icon" onClick={() => { setForm({...u}); setIsEdit(true); setShowForm(true); }}>✏️</button>
                    <button className="btn-icon danger" onClick={() => { setDeleteId(u.id); setShowConfirm(true); }}>🗑</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={showForm} onClose={() => setShowForm(false)} title={isEdit?'Edit User':'Add User'} footer={<><button className="btn btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button><button className="btn btn-primary" onClick={save}>Save</button></>}>
        <div className="form-grid">
          <FormField label="Full Name" required><Input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></FormField>
          <FormField label="Email" required><Input type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/></FormField>
          <FormField label="Role"><Select value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))}>{['Director','Admin','Project Manager','Site Engineer','Finance','Vendor'].map(r=><option key={r}>{r}</option>)}</Select></FormField>
          <FormField label="Department"><Input value={form.department} onChange={e=>setForm(f=>({...f,department:e.target.value}))}/></FormField>
        </div>
      </Modal>
      <ViewModal open={showView} onClose={()=>setShowView(false)} title="User" record={selected}/>
      <ConfirmDialog open={showConfirm} onClose={()=>setShowConfirm(false)} onConfirm={()=>deleteUser(deleteId)}/>
    </div>
  );
}

// ===== CLIENTS PAGE =====
export function ClientsPage() {
  const [clients, setClients] = useState(() => { const s = ls.get('clientsMaster'); return s.length ? s : CLIENTS; });
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ id:'',name:'',contact:'',mobile:'',email:'',address:'' });
  const [isEdit, setIsEdit] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const save = () => {
    if (!form.name) { toast.error('Client name required'); return; }
    let updated;
    if (isEdit) { updated = clients.map(c => c.id === form.id ? form : c); } else { updated = [...clients, { ...form, id: genId('C') }]; }
    ls.set('clientsMaster', updated); setClients(updated); setShowForm(false);
    toast.success(isEdit ? 'Updated' : 'Client added');
  };

  const filtered = clients.filter(c => !search || c.name?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <PageHeader title="🏢 Client Master" subtitle={`${clients.length} clients`} actions={<><ExportBtn/><button className="btn btn-primary" onClick={()=>{setForm({id:'',name:'',contact:'',mobile:'',email:'',address:''});setIsEdit(false);setShowForm(true)}}><Plus size={16}/> Add Client</button></>}/>
      <div className="toolbar"><SearchBar value={search} onChange={setSearch} placeholder="Search clients..."/></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>#</th><th>ID</th><th>Client Name</th><th>Contact Person</th><th>Mobile</th><th>Email</th><th>WOs</th><th>Actions</th></tr></thead>
          <tbody>{filtered.map((c,i)=>(
            <tr key={c.id}>
              <td>{i+1}</td>
              <td><span style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary)',fontSize:12}}>{c.id}</span></td>
              <td style={{fontWeight:600}}>{c.name}</td>
              <td>{c.contact}</td><td>{c.mobile}</td><td>{c.email}</td>
              <td><span className="badge badge-info">{ls.get('workOrders').filter(w=>w.clientName===c.name).length} WOs</span></td>
              <td>
                <div className="actions-cell">
                  <button className="btn-icon" onClick={()=>{setForm({...c});setIsEdit(true);setShowForm(true)}}>✏️</button>
                  <button className="btn-icon danger" onClick={()=>{setDeleteId(c.id);setShowConfirm(true)}}>🗑</button>
                </div>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <Modal open={showForm} onClose={()=>setShowForm(false)} title={isEdit?'Edit Client':'Add Client'} footer={<><button className="btn btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button><button className="btn btn-primary" onClick={save}>Save</button></>}>
        <div className="form-grid">
          <FormField label="Client Name" required><Input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></FormField>
          <FormField label="Contact Person"><Input value={form.contact} onChange={e=>setForm(f=>({...f,contact:e.target.value}))}/></FormField>
          <FormField label="Mobile"><Input value={form.mobile} onChange={e=>setForm(f=>({...f,mobile:e.target.value}))}/></FormField>
          <FormField label="Email"><Input type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/></FormField>
          <FormField label="Address" full><Textarea value={form.address} onChange={e=>setForm(f=>({...f,address:e.target.value}))} rows={2}/></FormField>
        </div>
      </Modal>
      <ConfirmDialog open={showConfirm} onClose={()=>setShowConfirm(false)} onConfirm={()=>{const u=clients.filter(c=>c.id!==deleteId);ls.set('clientsMaster',u);setClients(u);toast.success('Deleted')}}/>
    </div>
  );
}

// ===== VENDORS PAGE =====
export function VendorsPage() {
  const [vendors, setVendors] = useState(() => { const s = ls.get('vendorsMaster'); return s.length ? s : VENDORS; });
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ id:'',name:'',contact:'',mobile:'',email:'',department:'Civil',status:'Active' });
  const [isEdit, setIsEdit] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const save = () => {
    if (!form.name) { toast.error('Vendor name required'); return; }
    let updated;
    if (isEdit) { updated = vendors.map(v => v.id === form.id ? form : v); } else { updated = [...vendors, { ...form, id: genId('V') }]; }
    ls.set('vendorsMaster', updated); setVendors(updated); setShowForm(false);
    toast.success(isEdit ? 'Updated' : 'Vendor added');
  };

  const filtered = vendors.filter(v => !search || v.name?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <PageHeader title="🚛 Vendor / Contractor Master" subtitle={`${vendors.length} vendors`} actions={<><ExportBtn/><button className="btn btn-primary" onClick={()=>{setForm({id:'',name:'',contact:'',mobile:'',email:'',department:'Civil',status:'Active'});setIsEdit(false);setShowForm(true)}}><Plus size={16}/> Add Vendor</button></>}/>
      <div className="toolbar"><SearchBar value={search} onChange={setSearch} placeholder="Search vendors..."/></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>#</th><th>ID</th><th>Vendor Name</th><th>Contact</th><th>Mobile</th><th>Dept</th><th>Active WOs</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>{filtered.map((v,i)=>(
            <tr key={v.id}>
              <td>{i+1}</td>
              <td><span style={{fontFamily:'monospace',fontWeight:600,color:'var(--primary)',fontSize:12}}>{v.id}</span></td>
              <td style={{fontWeight:600}}>{v.name}</td>
              <td>{v.contact}</td><td>{v.mobile}</td>
              <td><span className="tag">{v.department}</span></td>
              <td><span className="badge badge-info">{ls.get('workOrders').filter(w=>w.vendorId===v.id).length} WOs</span></td>
              <td><StatusBadge status={v.status||'Active'}/></td>
              <td>
                <div className="actions-cell">
                  <button className="btn-icon" onClick={()=>{setForm({...v});setIsEdit(true);setShowForm(true)}}>✏️</button>
                  <button className="btn-icon danger" onClick={()=>{setDeleteId(v.id);setShowConfirm(true)}}>🗑</button>
                </div>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <Modal open={showForm} onClose={()=>setShowForm(false)} title={isEdit?'Edit Vendor':'Add Vendor'} footer={<><button className="btn btn-secondary" onClick={()=>setShowForm(false)}>Cancel</button><button className="btn btn-primary" onClick={save}>Save</button></>}>
        <div className="form-grid">
          <FormField label="Vendor Name" required><Input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></FormField>
          <FormField label="Contact Person"><Input value={form.contact} onChange={e=>setForm(f=>({...f,contact:e.target.value}))}/></FormField>
          <FormField label="Mobile"><Input value={form.mobile} onChange={e=>setForm(f=>({...f,mobile:e.target.value}))}/></FormField>
          <FormField label="Email"><Input type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/></FormField>
          <FormField label="Department"><Select value={form.department} onChange={e=>setForm(f=>({...f,department:e.target.value}))}>{['Civil','Electrical','Mechanical','Plumbing','IT','Safety','HVAC'].map(d=><option key={d}>{d}</option>)}</Select></FormField>
          <FormField label="Status"><Select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>{['Active','Inactive','Blacklisted'].map(s=><option key={s}>{s}</option>)}</Select></FormField>
        </div>
      </Modal>
      <ConfirmDialog open={showConfirm} onClose={()=>setShowConfirm(false)} onConfirm={()=>{const u=vendors.filter(v=>v.id!==deleteId);ls.set('vendorsMaster',u);setVendors(u);toast.success('Deleted')}}/>
    </div>
  );
}

// ===== NOTIFICATIONS PAGE =====
export function NotificationsPage() {
  const { notifications, markNotifRead, refreshNotifications } = useTheme();
  const [filter, setFilter] = useState('All');

  const markAll = () => {
    const all = ls.get('notifications').map(n => ({ ...n, read: true }));
    ls.set('notifications', all); refreshNotifications();
    toast.success('All notifications marked as read');
  };

  const addNotif = () => {
    const notifs = ls.get('notifications');
    notifs.unshift({ id: genId('N'), type: 'info', message: `System notification — ${new Date().toLocaleTimeString()}`, read: false, date: new Date().toISOString() });
    ls.set('notifications', notifs); refreshNotifications();
    toast.success('Test notification added');
  };

  const deleteNotif = (id) => {
    const all = ls.get('notifications').filter(n => n.id !== id);
    ls.set('notifications', all); refreshNotifications();
  };

  const filtered = notifications.filter(n => filter === 'All' || (filter === 'Unread' ? !n.read : n.read));

  const typeIcon = { warning: '⚠️', success: '✅', info: 'ℹ️', error: '❌' };
  const unread = notifications.filter(n => !n.read).length;

  return (
    <div>
      <PageHeader title="🔔 Notification Center" subtitle={`${unread} unread notifications`} actions={
        <><button className="btn btn-secondary" onClick={addNotif}>+ Test Notif</button><button className="btn btn-outline" onClick={markAll}>Mark All Read</button></>
      }/>
      <div className="toolbar">
        {['All','Unread','Read'].map(f => (
          <button key={f} className={`btn ${filter===f?'btn-primary':'btn-secondary'}`} onClick={()=>setFilter(f)}>{f}</button>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.length === 0 ? <div className="empty-state"><Bell size={48} style={{color:'var(--text3)'}}/><p>No notifications</p></div> :
          filtered.map(n => (
            <div key={n.id} style={{ background:'var(--card)', border:`1px solid ${n.read?'var(--border)':'var(--primary)'}`, borderRadius:'var(--radius-sm)', padding:'12px 16px', display:'flex', alignItems:'center', gap:12, opacity: n.read ? 0.7 : 1 }}>
              <span style={{ fontSize: 20 }}>{typeIcon[n.type] || 'ℹ️'}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize:13, fontWeight: n.read?400:600, color:'var(--text)' }}>{n.message}</div>
                <div style={{ fontSize:11, color:'var(--text3)', marginTop:2 }}>{new Date(n.date).toLocaleString()}</div>
              </div>
              {!n.read && <button className="btn btn-secondary btn-sm" onClick={() => markNotifRead(n.id)}>Mark Read</button>}
              <button className="btn-icon danger" onClick={() => deleteNotif(n.id)}><Trash2 size={14}/></button>
            </div>
          ))
        }
      </div>
    </div>
  );
}

// ===== SETTINGS PAGE =====
export function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [settings, setSettings] = useState(() => ls.getObj('settings') || { companyName:'UWOM Technologies', currency:'INR', timezone:'Asia/Kolkata', emailNotif:true, smsNotif:false, warrantyAlert:true, paymentAlert:true });

  const save = () => { ls.setObj('settings', settings); toast.success('Settings saved'); };
  const clearData = () => { ['enquiries','proposals','workOrders','scopes','milestones','tasks','progress','payments','qcRecords','approvals','handovers','warranties','complaints','closures','auditLogs','seeded'].forEach(k=>localStorage.removeItem(k)); toast.success('Data cleared — refresh to reload seed data'); };

  return (
    <div>
      <PageHeader title="⚙️ Settings" subtitle="System configuration and preferences" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 20 }}>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>🏢 Company Settings</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group"><label className="form-label">Company Name</label><Input value={settings.companyName} onChange={e=>setSettings(s=>({...s,companyName:e.target.value}))}/></div>
            <div className="form-group"><label className="form-label">Default Currency</label><Select value={settings.currency} onChange={e=>setSettings(s=>({...s,currency:e.target.value}))}>{['INR','USD','EUR','GBP','AED'].map(c=><option key={c}>{c}</option>)}</Select></div>
            <div className="form-group"><label className="form-label">Timezone</label><Select value={settings.timezone} onChange={e=>setSettings(s=>({...s,timezone:e.target.value}))}>{['Asia/Kolkata','UTC','America/New_York','Europe/London'].map(t=><option key={t}>{t}</option>)}</Select></div>
          </div>
        </div>

        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>🔔 Notification Settings</div>
          {[{key:'emailNotif',label:'Email Notifications'},{key:'smsNotif',label:'SMS Notifications'},{key:'warrantyAlert',label:'Warranty Expiry Alerts'},{key:'paymentAlert',label:'Payment Due Alerts'}].map(s=>(
            <div key={s.key} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
              <span style={{ fontSize:13 }}>{s.label}</span>
              <button className={`btn btn-sm ${settings[s.key]?'btn-success':'btn-secondary'}`} onClick={()=>setSettings(prev=>({...prev,[s.key]:!prev[s.key]}))}>
                {settings[s.key]?'Enabled':'Disabled'}
              </button>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>🎨 Appearance</div>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
            <span style={{ fontSize:13 }}>Theme Mode</span>
            <button className="btn btn-secondary" onClick={toggleTheme}>{theme==='dark'?'🌙 Dark Mode':'☀️ Light Mode'}</button>
          </div>
          <div style={{ padding:'12px 0', color:'var(--text2)', fontSize:12 }}>Current user: <strong>{user?.name}</strong> ({user?.role})</div>
        </div>

        <div className="card">
          <div className="card-title" style={{ marginBottom: 16 }}>⚠️ Data Management</div>
          <p style={{ fontSize:13, color:'var(--text2)', marginBottom:16 }}>Reset all data to initial seed state. This cannot be undone.</p>
          <button className="btn btn-danger" onClick={clearData}>🗑 Clear All Data & Reset</button>
        </div>
      </div>
      <div style={{ marginTop:20 }}>
        <button className="btn btn-primary" onClick={save}>💾 Save Settings</button>
      </div>
    </div>
  );
}
