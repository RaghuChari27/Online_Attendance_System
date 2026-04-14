import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  UserCheck, 
  Settings, 
  BarChart3,
  CalendarDays
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();

  const adminLinks = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Manage Users', icon: Users, path: '/users' },
    { name: 'Manage Classes', icon: BookOpen, path: '/classes' },
    { name: 'Reports', icon: BarChart3, path: '/reports' },
  ];

  const teacherLinks = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Mark Attendance', icon: UserCheck, path: '/mark-attendance' },
    { name: 'My Classes', icon: BookOpen, path: '/classes' },
  ];

  const studentLinks = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'My Attendance', icon: CalendarDays, path: '/my-attendance' },
  ];

  const links = user?.role === 'admin' ? adminLinks : user?.role === 'teacher' ? teacherLinks : studentLinks;

  return (
    <aside className="fixed left-0 top-16 z-20 h-[calc(100vh-64px)] w-64 border-r border-white/10 bg-slate-900/50 backdrop-blur-xl transition-all duration-300 hidden md:block">
      <div className="flex h-full flex-col justify-between py-6 px-4">
        <div className="space-y-2">
          {links.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <link.icon className="h-5 w-5" />
              {link.name}
            </NavLink>
          ))}
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-4 border border-white/5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">System Status</p>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs text-slate-300">Servers Operational</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
