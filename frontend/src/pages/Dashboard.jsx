import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  Activity,
  ArrowUpRight,
  UserCheck,
  ClipboardList
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
  <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-xl transition-all duration-300 hover:border-primary-500/50">
    <div className="flex items-center justify-between">
      <div className={`rounded-xl p-3 bg-${color}-500/10 text-${color}-400`}>
        <Icon className="h-6 w-6" />
      </div>
      {trend && (
        <span className="flex items-center gap-1 text-xs font-medium text-emerald-400">
          <ArrowUpRight className="h-4 w-4" />
          {trend}%
        </span>
      )}
    </div>
    <div className="mt-4">
      <h3 className="text-sm font-medium text-slate-400">{title}</h3>
      <p className="mt-1 text-2xl font-bold text-white">{value}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/analytics');
        setStats(res.data.data);
      } catch (err) {
        console.error('Error fetching stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500/30 border-t-primary-500" />
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name}!</h1>
        <p className="text-slate-400">Here's what's happening with the attendance system today.</p>
      </div>

      {/* Role-Specific Stats */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {user?.role === 'admin' && (
          <>
            <StatCard title="Total Students" value={stats?.totalStudents || 0} icon={Users} color="blue" />
            <StatCard title="Total Teachers" value={stats?.totalTeachers || 0} icon={GraduationCap} color="purple" />
            <StatCard title="Active Classes" value={stats?.totalClasses || 0} icon={BookOpen} color="amber" />
            <StatCard title="Avg. Attendance" value={`${stats?.overallAttendance?.toFixed(1) || 0}%`} icon={Activity} color="emerald" trend="2.4" />
          </>
        )}

        {user?.role === 'teacher' && (
          <>
            <StatCard title="My Classes" value={stats?.totalClasses || 0} icon={BookOpen} color="amber" />
            <StatCard title="Sessions Today" value={stats?.classStats?.length || 0} icon={ClipboardList} color="blue" />
            <StatCard title="Marked Today" value={stats?.classStats?.filter(c => c.totalSessions > 0).length || 0} icon={UserCheck} color="emerald" />
            <StatCard title="Participation" value="94%" icon={Activity} color="purple" trend="0.8" />
          </>
        )}

        {user?.role === 'student' && (
          <>
            <StatCard title="Avg. Attendance" value={`${stats?.subjectStats?.reduce((acc, s) => acc + s.attendance, 0) / (stats.subjectStats.length || 1) || 0}%`} icon={Activity} color="emerald" />
            <StatCard title="Classes Attended" value={stats?.subjectStats?.reduce((acc, s) => acc + s.present, 0) || 0} icon={UserCheck} color="blue" />
            <StatCard title="Total Subjects" value={stats?.subjectStats?.length || 0} icon={BookOpen} color="amber" />
            <StatCard title="Missed Classes" value="3" icon={Activity} color="red" />
          </>
        )}
      </div>

      {/* Role-Specific Content Area */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-xl">
          <h2 className="text-lg font-semibold text-white mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 rounded-xl bg-white/5 p-4 border border-white/5">
                <div className="h-10 w-10 rounded-lg bg-primary-500/20 flex items-center justify-center text-primary-400">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Attendance marked for CS101 - Operating Systems</p>
                  <p className="text-xs text-slate-500">2 hours ago</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-xl">
          <h2 className="text-lg font-semibold text-white mb-4">Performance Insights</h2>
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
              <p className="text-sm font-medium text-orange-400">Low Attendance Alert</p>
              <p className="text-xs text-orange-200/60 mt-1">Found 3 subjects where attendance is below 75%.</p>
            </div>
            
            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Top Performing Subject</p>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-300">Advanced Mathematics</span>
                <span className="text-sm font-bold text-emerald-400">98%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '98%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
