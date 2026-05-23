// ===== DUMMY DATA & localStorage helpers =====
import { format, subDays, addDays } from 'date-fns';

const today = new Date();
const fmt = (d) => format(d, 'yyyy-MM-dd');

export const CLIENTS = [
  { id: 'C001', name: 'Apex Infrastructure Ltd', contact: 'Rajesh Kumar', mobile: '9876543210', email: 'rajesh@apex.com' },
  { id: 'C002', name: 'Metro Builders Pvt Ltd', contact: 'Sunita Sharma', mobile: '9765432109', email: 'sunita@metro.com' },
  { id: 'C003', name: 'Horizon Projects', contact: 'Amit Patel', mobile: '9654321098', email: 'amit@horizon.com' },
  { id: 'C004', name: 'Skyline Corp', contact: 'Priya Singh', mobile: '9543210987', email: 'priya@skyline.com' },
  { id: 'C005', name: 'National Infra Co', contact: 'Deepak Verma', mobile: '9432109876', email: 'deepak@nifl.com' },
];

export const VENDORS = [
  { id: 'V001', name: 'TechBuild Solutions', contact: 'Ravi Nair', mobile: '9111222333', email: 'ravi@techbuild.com', department: 'Civil' },
  { id: 'V002', name: 'PowerGrid Contractors', contact: 'Suresh Iyer', mobile: '9222333444', email: 'suresh@pgc.com', department: 'Electrical' },
  { id: 'V003', name: 'AquaSystems Pvt Ltd', contact: 'Meena Joshi', mobile: '9333444555', email: 'meena@aqua.com', department: 'Plumbing' },
  { id: 'V004', name: 'SafetyFirst Services', contact: 'Arjun Das', mobile: '9444555666', email: 'arjun@safety.com', department: 'Safety' },
];

export const USERS = [
  { id: 'U001', name: 'Vikram Shah', role: 'Director', email: 'vikram@uwom.com', password: 'director123', department: 'Management', avatar: 'VS' },
  { id: 'U002', name: 'Anita Roy', role: 'Admin', email: 'anita@uwom.com', password: 'admin123', department: 'Administration', avatar: 'AR' },
  { id: 'U003', name: 'Sanjay Mehta', role: 'Project Manager', email: 'sanjay@uwom.com', password: 'pm123', department: 'Projects', avatar: 'SM' },
  { id: 'U004', name: 'Kavya Reddy', role: 'Site Engineer', email: 'kavya@uwom.com', password: 'site123', department: 'Engineering', avatar: 'KR' },
  { id: 'U005', name: 'Rahul Gupta', role: 'Finance', email: 'rahul@uwom.com', password: 'finance123', department: 'Finance', avatar: 'RG' },
  { id: 'U006', name: 'TechBuild Vendor', role: 'Vendor', email: 'vendor@uwom.com', password: 'vendor123', department: 'External', avatar: 'TV' },
];

export const WORK_TYPES = ['Civil Construction', 'Electrical Installation', 'Plumbing & Sanitation', 'HVAC', 'Interior Design', 'Landscaping', 'IT Infrastructure', 'Security Systems'];
export const DEPARTMENTS = ['Civil', 'Electrical', 'Mechanical', 'IT', 'Finance', 'Admin', 'Projects', 'Quality'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUS_ENQUIRY = ['New', 'In Discussion', 'Proposal Sent', 'Converted', 'Lost', 'Cancelled'];
export const STATUS_PROPOSAL = ['Draft', 'Sent', 'Under Review', 'Approved', 'Rejected', 'Converted'];
export const STATUS_WO = ['Draft', 'Active', 'On Hold', 'Completed', 'Cancelled', 'Delayed'];
export const STATUS_TASK = ['Pending', 'In Progress', 'Completed', 'Hold', 'Cancelled'];
export const STATUS_PAYMENT = ['Pending', 'Partially Paid', 'Paid', 'Overdue', 'Disputed'];
export const STATUS_QC = ['Passed', 'Failed', 'Rework Required', 'Pending'];
export const STATUS_APPROVAL = ['Pending', 'Approved', 'Rejected', 'Sent Back'];
export const STATUS_WARRANTY = ['Active', 'Expired', 'Expiring Soon', 'Renewed'];
export const STATUS_COMPLAINT = ['Open', 'In Progress', 'Resolved', 'Closed', 'Escalated'];

// --- localStorage helpers ---
export const ls = {
  get: (key) => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } },
  set: (key, val) => localStorage.setItem(key, JSON.stringify(val)),
  getObj: (key) => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } },
  setObj: (key, val) => localStorage.setItem(key, JSON.stringify(val)),
};

export const genId = (prefix) => `${prefix}${Date.now().toString(36).toUpperCase()}`;
export const now = () => new Date().toISOString();

export const addAuditLog = (module, recordId, field, prev, next, updatedBy) => {
  const logs = ls.get('auditLogs');
  logs.push({ id: genId('AUD'), module, recordId, field, prev, next, updatedBy, updatedAt: now(), remarks: '' });
  ls.set('auditLogs', logs);
};

// --- Seed initial data ---
export const seedData = () => {
  if (ls.get('seeded').length) return;

  const enquiries = [
    { id: 'ENQ001', date: fmt(subDays(today,30)), clientId:'C001', clientName:'Apex Infrastructure Ltd', contact:'Rajesh Kumar', mobile:'9876543210', email:'rajesh@apex.com', workType:'Civil Construction', requirement:'Construction of office block G', location:'Mumbai', budget:5000000, startDate:fmt(addDays(today,15)), priority:'High', assignedTo:'Sanjay Mehta', status:'Converted', remarks:'Urgent requirement' },
    { id: 'ENQ002', date: fmt(subDays(today,20)), clientId:'C002', clientName:'Metro Builders Pvt Ltd', contact:'Sunita Sharma', mobile:'9765432109', email:'sunita@metro.com', workType:'Electrical Installation', requirement:'Complete electrical wiring for warehouse', location:'Pune', budget:1500000, startDate:fmt(addDays(today,10)), priority:'Medium', assignedTo:'Kavya Reddy', status:'Proposal Sent', remarks:'Budget is flexible' },
    { id: 'ENQ003', date: fmt(subDays(today,10)), clientId:'C003', clientName:'Horizon Projects', contact:'Amit Patel', mobile:'9654321098', email:'amit@horizon.com', workType:'HVAC', requirement:'HVAC installation for 5 floors', location:'Ahmedabad', budget:3000000, startDate:fmt(addDays(today,30)), priority:'High', assignedTo:'Sanjay Mehta', status:'In Discussion', remarks:'Needs site visit first' },
    { id: 'ENQ004', date: fmt(subDays(today,5)), clientId:'C004', clientName:'Skyline Corp', contact:'Priya Singh', mobile:'9543210987', email:'priya@skyline.com', workType:'IT Infrastructure', requirement:'Server room setup and LAN cabling', location:'Delhi', budget:800000, startDate:fmt(addDays(today,7)), priority:'Critical', assignedTo:'Anita Roy', status:'New', remarks:'' },
    { id: 'ENQ005', date: fmt(subDays(today,45)), clientId:'C005', clientName:'National Infra Co', contact:'Deepak Verma', mobile:'9432109876', email:'deepak@nifl.com', workType:'Civil Construction', requirement:'Bridge repair and reinforcement', location:'Chennai', budget:12000000, startDate:fmt(subDays(today,5)), priority:'Critical', assignedTo:'Sanjay Mehta', status:'Converted', remarks:'Govt. project' },
  ];

  const proposals = [
    { id: 'PRO001', enquiryId:'ENQ001', clientName:'Apex Infrastructure Ltd', workType:'Civil Construction', date:fmt(subDays(today,25)), scope:'Construction of office block G including foundation, structure, finishing', cost:4800000, tax:864000, discount:100000, finalAmount:5564000, validTill:fmt(addDays(today,30)), paymentTerms:'30% advance, 40% on completion, 30% after handover', timeline:'6 months', preparedBy:'Sanjay Mehta', status:'Converted', remarks:'Client accepted scope' },
    { id: 'PRO002', enquiryId:'ENQ005', clientName:'National Infra Co', workType:'Civil Construction', date:fmt(subDays(today,40)), scope:'Bridge repair with reinforcement bars and concrete resurfacing', cost:11500000, tax:2070000, discount:500000, finalAmount:13070000, validTill:fmt(addDays(today,15)), paymentTerms:'25% advance, 50% milestone-based, 25% final', timeline:'8 months', preparedBy:'Sanjay Mehta', status:'Converted', remarks:'Govt. approved budget' },
    { id: 'PRO003', enquiryId:'ENQ002', clientName:'Metro Builders Pvt Ltd', workType:'Electrical Installation', date:fmt(subDays(today,15)), scope:'Complete electrical wiring, panel installation, testing', cost:1400000, tax:252000, discount:0, finalAmount:1652000, validTill:fmt(addDays(today,20)), paymentTerms:'50% advance, 50% on completion', timeline:'3 months', preparedBy:'Kavya Reddy', status:'Approved', remarks:'Pending client sign' },
  ];

  const workOrders = [
    { id: 'WO001', proposalId:'PRO001', woType:'Construction', clientName:'Apex Infrastructure Ltd', vendorId:'V001', vendorName:'TechBuild Solutions', department:'Civil', projectName:'Office Block G', location:'Mumbai', priority:'High', startDate:fmt(subDays(today,15)), endDate:fmt(addDays(today,165)), totalValue:5564000, tax:864000, advance:1669200, paymentTerms:'Milestone-based', retention:278200, currency:'INR', status:'Active', remarks:'Site work started', progress:35 },
    { id: 'WO002', proposalId:'PRO002', woType:'Repair', clientName:'National Infra Co', vendorId:'V001', vendorName:'TechBuild Solutions', department:'Civil', projectName:'Bridge Reinforcement Chennai', location:'Chennai', priority:'Critical', startDate:fmt(subDays(today,10)), endDate:fmt(addDays(today,230)), totalValue:13070000, tax:2070000, advance:3267500, paymentTerms:'Milestone-based', retention:653500, currency:'INR', status:'Active', remarks:'Govt inspection pending', progress:15 },
    { id: 'WO003', proposalId:'PRO003', woType:'Installation', clientName:'Metro Builders Pvt Ltd', vendorId:'V002', vendorName:'PowerGrid Contractors', department:'Electrical', projectName:'Warehouse Electrical', location:'Pune', priority:'Medium', startDate:fmt(addDays(today,5)), endDate:fmt(addDays(today,95)), totalValue:1652000, tax:252000, advance:826000, paymentTerms:'50-50', retention:82600, currency:'INR', status:'Draft', remarks:'Pending site visit', progress:0 },
  ];

  const scopes = [
    { id: 'SC001', woId:'WO001', scopeName:'Foundation Work', description:'Excavation, PCC, RCC foundation', qty:1, unit:'LS', cost:800000, status:'Completed', completion:100, remarks:'' },
    { id: 'SC002', woId:'WO001', scopeName:'Structural Work', description:'RCC columns, beams, slabs', qty:1, unit:'LS', cost:2000000, status:'In Progress', completion:60, remarks:'2nd floor ongoing' },
    { id: 'SC003', woId:'WO001', scopeName:'Brick Work', description:'Internal and external brick masonry', qty:500, unit:'SQM', cost:750000, status:'Pending', completion:0, remarks:'' },
    { id: 'SC004', woId:'WO001', scopeName:'Finishing Work', description:'Plastering, painting, flooring', qty:1, unit:'LS', cost:1250000, status:'Pending', completion:0, remarks:'' },
    { id: 'SC005', woId:'WO002', scopeName:'Inspection & Assessment', description:'Structural assessment of bridge', qty:1, unit:'LS', cost:500000, status:'Completed', completion:100, remarks:'' },
    { id: 'SC006', woId:'WO002', scopeName:'Reinforcement Work', description:'Additional rebar installation', qty:1, unit:'LS', cost:6000000, status:'In Progress', completion:20, remarks:'' },
  ];

  const milestones = [
    { id: 'MS001', woId:'WO001', scopeId:'SC001', scopeName:'Foundation Work', name:'Foundation Complete', startDate:fmt(subDays(today,15)), endDate:fmt(subDays(today,2)), dependency:'', responsible:'Kavya Reddy', weightage:20, completion:100, status:'Completed', remarks:'' },
    { id: 'MS002', woId:'WO001', scopeId:'SC002', scopeName:'Structural Work', name:'Ground Floor Structure', startDate:fmt(subDays(today,5)), endDate:fmt(addDays(today,25)), dependency:'MS001', responsible:'Kavya Reddy', weightage:25, completion:60, status:'In Progress', remarks:'On track' },
    { id: 'MS003', woId:'WO001', scopeId:'SC002', scopeName:'Structural Work', name:'First Floor Structure', startDate:fmt(addDays(today,26)), endDate:fmt(addDays(today,55)), dependency:'MS002', responsible:'Kavya Reddy', weightage:20, completion:0, status:'Pending', remarks:'' },
    { id: 'MS004', woId:'WO001', scopeId:'SC003', scopeName:'Brick Work', name:'Brick Work All Floors', startDate:fmt(addDays(today,60)), endDate:fmt(addDays(today,100)), dependency:'MS003', responsible:'Sanjay Mehta', weightage:15, completion:0, status:'Pending', remarks:'' },
    { id: 'MS005', woId:'WO002', scopeId:'SC005', scopeName:'Inspection & Assessment', name:'Site Assessment Done', startDate:fmt(subDays(today,10)), endDate:fmt(subDays(today,5)), dependency:'', responsible:'Kavya Reddy', weightage:10, completion:100, status:'Completed', remarks:'' },
  ];

  const tasks = [
    { id: 'TSK001', woId:'WO001', milestoneId:'MS001', milestoneName:'Foundation Complete', name:'Excavation', description:'Excavate to 3m depth as per drawing', assignedTo:'Kavya Reddy', priority:'High', startDate:fmt(subDays(today,15)), dueDate:fmt(subDays(today,10)), checklist:['Mark boundaries','Excavate','Level check','Safety barrier'], status:'Completed', remarks:'Done ahead of schedule' },
    { id: 'TSK002', woId:'WO001', milestoneId:'MS001', milestoneName:'Foundation Complete', name:'PCC Laying', description:'Plain cement concrete 1:4:8', assignedTo:'Kavya Reddy', priority:'High', startDate:fmt(subDays(today,9)), dueDate:fmt(subDays(today,6)), checklist:['Mix preparation','Pour PCC','Level check'], status:'Completed', remarks:'' },
    { id: 'TSK003', woId:'WO001', milestoneId:'MS002', milestoneName:'Ground Floor Structure', name:'Column Shuttering', description:'Set formwork for RCC columns', assignedTo:'Kavya Reddy', priority:'High', startDate:fmt(subDays(today,4)), dueDate:fmt(addDays(today,2)), checklist:['Alignment check','Shuttering fix','Tighten bolts'], status:'In Progress', remarks:'' },
    { id: 'TSK004', woId:'WO001', milestoneId:'MS002', milestoneName:'Ground Floor Structure', name:'Rebar Placement', description:'Place reinforcement bars as per design', assignedTo:'Sanjay Mehta', priority:'High', startDate:fmt(addDays(today,1)), dueDate:fmt(addDays(today,8)), checklist:['Rebar cut','Placement','Binding','Inspection'], status:'Pending', remarks:'' },
    { id: 'TSK005', woId:'WO002', milestoneId:'MS005', milestoneName:'Site Assessment Done', name:'Crack Mapping', description:'Document all cracks and damage', assignedTo:'Kavya Reddy', priority:'Critical', startDate:fmt(subDays(today,10)), dueDate:fmt(subDays(today,8)), checklist:['Photography','Measurement','Report'], status:'Completed', remarks:'Report submitted' },
  ];

  const progress = [
    { id: 'PRG001', woId:'WO001', taskId:'TSK001', taskName:'Excavation', workItem:'Excavation work', totalQty:3000, completedQty:3000, remainingQty:0, pct:100, date:fmt(subDays(today,10)), updatedBy:'Kavya Reddy', remarks:'Complete', status:'Completed' },
    { id: 'PRG002', woId:'WO001', taskId:'TSK002', taskName:'PCC Laying', workItem:'PCC 1:4:8', totalQty:200, completedQty:200, remainingQty:0, pct:100, date:fmt(subDays(today,6)), updatedBy:'Kavya Reddy', remarks:'Cured properly', status:'Completed' },
    { id: 'PRG003', woId:'WO001', taskId:'TSK003', taskName:'Column Shuttering', workItem:'Formwork setting', totalQty:12, completedQty:7, remainingQty:5, pct:58, date:fmt(today), updatedBy:'Kavya Reddy', remarks:'5 columns remaining', status:'In Progress' },
  ];

  const payments = [
    { id: 'PAY001', woId:'WO001', totalValue:5564000, advancePaid:1669200, currentPaid:0, remaining:3894800, invoiceNo:'INV-2024-001', invoiceDate:fmt(subDays(today,14)), dueDate:fmt(subDays(today,7)), mode:'Bank Transfer', paymentStatus:'Partially Paid', remarks:'Advance received' },
    { id: 'PAY002', woId:'WO002', totalValue:13070000, advancePaid:3267500, currentPaid:0, remaining:9802500, invoiceNo:'INV-2024-002', invoiceDate:fmt(subDays(today,8)), dueDate:fmt(addDays(today,7)), mode:'Cheque', paymentStatus:'Partially Paid', remarks:'Advance cleared' },
  ];

  const qcRecords = [
    { id: 'QC001', woId:'WO001', taskId:'TSK001', taskName:'Excavation', checkedBy:'Sanjay Mehta', checkDate:fmt(subDays(today,9)), qualityStatus:'Passed', issueFound:'None', correctionRequired:'No', remarks:'Meets spec' },
    { id: 'QC002', woId:'WO001', taskId:'TSK002', taskName:'PCC Laying', checkedBy:'Sanjay Mehta', checkDate:fmt(subDays(today,5)), qualityStatus:'Passed', issueFound:'Minor leveling issue', correctionRequired:'Yes', remarks:'Corrected and re-checked' },
    { id: 'QC003', woId:'WO001', taskId:'TSK003', taskName:'Column Shuttering', checkedBy:'Sanjay Mehta', checkDate:fmt(today), qualityStatus:'Rework Required', issueFound:'2 columns misaligned', correctionRequired:'Yes', remarks:'Needs realignment' },
  ];

  const approvals = [
    { id: 'APR001', woId:'WO001', type:'Payment Release Approval', requestedBy:'Sanjay Mehta', requestedDate:fmt(subDays(today,7)), level:'Finance', approverName:'Rahul Gupta', status:'Approved', remarks:'Payment cleared' },
    { id: 'APR002', woId:'WO002', type:'Scope Change Approval', requestedBy:'Kavya Reddy', requestedDate:fmt(subDays(today,3)), level:'Project Manager', approverName:'Sanjay Mehta', status:'Pending', remarks:'' },
  ];

  const handovers = [
    { id: 'HDV001', woId:'WO001', date: fmt(addDays(today,170)), documents:'As-built drawings, Test reports', trainingVideos:'3 training videos', notes:'All systems operational', clientAccepted:'Pending', acceptedBy:'', remarks:'Scheduled post completion', status:'Pending' },
  ];

  const warranties = [
    { id: 'WAR001', woId:'WO001', startDate:fmt(addDays(today,170)), endDate:fmt(addDays(today,535)), supportPeriod:'12 months', renewalDate:fmt(addDays(today,500)), status:'Pending', alertStatus:'None', remarks:'Post handover' },
  ];

  const complaints = [
    { id: 'CMP001', woId:'WO001', date:fmt(subDays(today,2)), description:'Water seepage at column C3', priority:'High', assignedTo:'Kavya Reddy', expectedResolution:fmt(addDays(today,3)), actualResolution:'', status:'In Progress', resolution:'Investigation underway', remarks:'' },
  ];

  const closures = [];
  const scopeChanges = [
    { id: 'SCR001', woId:'WO001', description:'Additional waterproofing layer required', reason:'Client request after site inspection', costImpact:150000, timelineImpact:'7 days', requestedBy:'Sanjay Mehta', requestedDate:fmt(subDays(today,5)), approvalStatus:'Pending', remarks:'' },
  ];

  ls.set('enquiries', enquiries);
  ls.set('proposals', proposals);
  ls.set('workOrders', workOrders);
  ls.set('scopes', scopes);
  ls.set('milestones', milestones);
  ls.set('tasks', tasks);
  ls.set('progress', progress);
  ls.set('payments', payments);
  ls.set('qcRecords', qcRecords);
  ls.set('approvals', approvals);
  ls.set('handovers', handovers);
  ls.set('warranties', warranties);
  ls.set('complaints', complaints);
  ls.set('closures', closures);
  ls.set('scopeChanges', scopeChanges);
  ls.set('auditLogs', []);
  ls.set('notifications', [
    { id:'N001', type:'warning', message:'WO001 - Payment overdue by 7 days', read:false, date:now() },
    { id:'N002', type:'info', message:'New complaint raised for WO001', read:false, date:now() },
    { id:'N003', type:'success', message:'Foundation milestone completed', read:true, date:now() },
  ]);
  ls.set('seeded', ['done']);
};

export const getBadgeClass = (status) => {
  const s = (status||'').toLowerCase();
  if (['completed','approved','passed','paid','active','resolved','closed','converted'].some(x=>s.includes(x))) return 'badge-success';
  if (['in progress','partially paid','in discussion','rework'].some(x=>s.includes(x))) return 'badge-info';
  if (['pending','draft','new','sent','open','scheduled'].some(x=>s.includes(x))) return 'badge-warning';
  if (['rejected','failed','cancelled','lost','overdue','delayed'].some(x=>s.includes(x))) return 'badge-danger';
  return 'badge-secondary';
};
