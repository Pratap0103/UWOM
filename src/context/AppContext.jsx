import React, { createContext, useContext, useState, useEffect } from 'react';
import { ls, USERS } from '../data.js';

const AuthContext = createContext(null);
const ThemeContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = ls.getObj('currentUser');
    return saved?.id ? saved : null;
  });
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifications, setNotifications] = useState(() => ls.get('notifications'));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const login = (email, password) => {
    const found = USERS.find(u => u.email === email && u.password === password);
    if (found) {
      const u = { ...found };
      delete u.password;
      setUser(u);
      ls.setObj('currentUser', u);
      return { success: true, user: u };
    }
    return { success: false, error: 'Invalid credentials' };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');
  const toggleSidebar = () => setSidebarOpen(s => !s);

  const refreshNotifications = () => setNotifications(ls.get('notifications'));
  const markNotifRead = (id) => {
    const notifs = ls.get('notifications').map(n => n.id === id ? { ...n, read: true } : n);
    ls.set('notifications', notifs);
    setNotifications(notifs);
  };

  const canAccess = (module) => {
    if (!user) return false;
    const role = user.role;
    const roleMap = {
      Director: '*',
      Admin: ['Dashboard','Enquiry','Proposal','WorkOrder','Scope','BOQ','Task','Progress','Payment','QC','Approval','ScopeChange','Handover','Warranty','Complaint','Closure','Reports','Client','Vendor','Notification','Settings'],
      'Project Manager': ['Dashboard','Scope','BOQ','Task','Progress','QC','ScopeChange','Complaint','Reports','Notification'],
      'Site Engineer': ['Dashboard','Task','Progress','QC','Complaint','Notification'],
      Finance: ['Dashboard','Payment','Approval','Reports','Notification'],
      Vendor: ['Dashboard','Task','Progress','Payment','Notification'],
    };
    const access = roleMap[role];
    if (access === '*') return true;
    return Array.isArray(access) && access.includes(module);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, canAccess }}>
      <ThemeContext.Provider value={{ theme, toggleTheme, sidebarOpen, toggleSidebar, notifications, refreshNotifications, markNotifRead }}>
        {children}
      </ThemeContext.Provider>
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export const useTheme = () => useContext(ThemeContext);
