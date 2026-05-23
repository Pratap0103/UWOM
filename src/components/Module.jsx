// Shared CRUD module factory used by all pages
import React, { useState, useCallback } from 'react';
import {
  PageHeader, Modal, ConfirmDialog, StatusBadge, PriorityBadge,
  SearchBar, FilterSelect, Tabs, EmptyState, AuditLogSection,
  ExportBtn, PrintBtn, toast, FormField, Input, Select, Textarea
} from '../components/UI.jsx';
import { ls, genId, now, addAuditLog } from '../data.js';
import { useAuth } from '../context/AppContext.jsx';
import { Eye, Edit2, Trash2, Plus, ChevronRight } from 'lucide-react';

// Generic Pending Table
export const PendingTable = ({ records, onView, onEdit, onDelete, cols }) => (
  <div className="table-wrap">
    <table>
      <thead>
        <tr>
          {(cols || ['#','Ref No','Work Order','Title','Assigned To','Dept','Priority','Start Date','Due Date','Status','Created By','Actions']).map(c => <th key={c}>{c}</th>)}
        </tr>
      </thead>
      <tbody>
        {records.length === 0 ? (
          <tr><td colSpan={99}><EmptyState message="No pending records found" /></td></tr>
        ) : records.map((r, i) => (
          <tr key={r.id}>
            <td>{i + 1}</td>
            <td><span style={{ fontFamily:'monospace', fontWeight:600, color:'var(--primary)', fontSize:12 }}>{r.id}</span></td>
            <td>{r.woId || r.workOrderId || '—'}</td>
            <td style={{ fontWeight:500 }}>{r.name || r.title || r.enquiryNo || r.scopeName || r.milestoneName || r.taskName || r.clientName || r.description?.substring(0,40) || '—'}</td>
            <td>{r.assignedTo || r.responsible || r.checkedBy || r.preparedBy || r.requestedBy || '—'}</td>
            <td>{r.department || r.dept || '—'}</td>
            <td>{r.priority ? <PriorityBadge priority={r.priority} /> : '—'}</td>
            <td>{r.startDate || r.date || r.checkDate || '—'}</td>
            <td>{r.dueDate || r.endDate || r.validTill || r.expectedResolution || '—'}</td>
            <td><StatusBadge status={r.status} /></td>
            <td>{r.createdBy || r.preparedBy || r.updatedBy || 'System'}</td>
            <td>
              <div className="actions-cell">
                <button className="btn-icon primary" onClick={() => onView(r)} title="View"><Eye size={14} /></button>
                <button className="btn-icon" onClick={() => onEdit(r)} title="Edit"><Edit2 size={14} /></button>
                <button className="btn-icon danger" onClick={() => onDelete(r.id)} title="Delete"><Trash2 size={14} /></button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// Generic History Table
export const HistoryTable = ({ records, onView }) => (
  <div className="table-wrap">
    <table>
      <thead>
        <tr>
          {['#','Ref No','Work Order','Title','Prev Status','Current Status','Updated By','Date','Remarks','Actions'].map(c => <th key={c}>{c}</th>)}
        </tr>
      </thead>
      <tbody>
        {records.length === 0 ? (
          <tr><td colSpan={10}><EmptyState message="No history records found" /></td></tr>
        ) : records.map((r, i) => (
          <tr key={r.id}>
            <td>{i + 1}</td>
            <td><span style={{ fontFamily:'monospace', fontWeight:600, color:'var(--success)', fontSize:12 }}>{r.id}</span></td>
            <td>{r.woId || '—'}</td>
            <td style={{ fontWeight:500 }}>{r.name || r.title || r.clientName || r.description?.substring(0,35) || '—'}</td>
            <td><StatusBadge status={r.prevStatus || 'Active'} /></td>
            <td><StatusBadge status={r.status} /></td>
            <td>{r.updatedBy || r.preparedBy || r.checkedBy || 'System'}</td>
            <td>{r.updatedDate || r.date || r.checkDate || r.startDate || '—'}</td>
            <td style={{ color:'var(--text2)', fontSize:12 }}>{r.remarks || '—'}</td>
            <td>
              <button className="btn-icon primary" onClick={() => onView(r)} title="View"><Eye size={14} /></button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// View Details Modal
export const ViewModal = ({ open, onClose, title, record }) => {
  if (!record) return null;
  return (
    <Modal open={open} onClose={onClose} title={`👁 View: ${title}`} size="modal-lg"
      footer={<button className="btn btn-secondary" onClick={onClose}>Close</button>}>
      <div className="view-grid">
        {Object.entries(record).filter(([k]) => !['id'].includes(k)).map(([k, v]) => (
          <div key={k} style={{ padding:'10px 14px', background:'var(--bg3)', borderRadius:'var(--radius-sm)' }}>
            <div style={{ fontSize:10, fontWeight:600, color:'var(--text3)', textTransform:'uppercase', marginBottom:4 }}>{k.replace(/([A-Z])/g,' $1').trim()}</div>
            <div style={{ fontSize:13, color:'var(--text)', wordBreak:'break-word' }}>
              {typeof v === 'number' ? v.toLocaleString() : String(v || '—')}
            </div>
          </div>
        ))}
      </div>
      <AuditLogSection recordId={record?.id} />
    </Modal>
  );
};
