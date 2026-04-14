import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Clock,
  BookOpen,
  TrendingDown,
  TrendingUp
} from 'lucide-react';

const MyAttendance = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/analytics');
      setStats(res.data.data);
    } catch (err) {
      console.error('Error fetching student stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex h-96 items-center justify-center text-slate-500">Loading your records...</div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">My Attendance</h1>
        <p className="text-slate-400">Detailed overview of your presence across all subjects</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {stats?.subjectStats?.map((subject, index) => (
          <div key={index} className="rounded-2xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-400">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white">{subject.subject}</h3>
                  <p className="text-xs text-slate-500">Total {subject.totalClasses} classes</p>
                </div>
              </div>
              <div className={`flex items-center gap-1 text-sm font-bold ${
                subject.attendance >= 75 ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {subject.attendance >= 75 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                {subject.attendance.toFixed(1)}%
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Classes Attended</span>
                <span className="text-white font-medium">{subject.present}</span>
              </div>
              
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    subject.attendance >= 75 ? 'bg-emerald-500' : 'bg-red-500'
                  }`} 
                  style={{ width: `${subject.attendance}%` }} 
                />
              </div>

              {subject.attendance < 75 && (
                <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <p className="text-[10px] text-red-200 uppercase font-bold tracking-wider">Warning: Low Attendance</p>
                  <p className="text-xs text-red-400/80 mt-0.5">You are below the minimum 75% requirement.</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-8">
        <h2 className="text-lg font-bold text-white mb-6">Attendance Summary</h2>
        <div className="flex flex-wrap gap-8">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Present</p>
              <p className="text-xl font-bold text-white">
                {stats?.subjectStats?.reduce((acc, s) => acc + s.present, 0) || 0}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-400">
              <XCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Absent</p>
              <p className="text-xl font-bold text-white">
                {stats?.subjectStats?.reduce((acc, s) => acc + (s.totalClasses - s.present), 0) || 0}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-400">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">Overall %</p>
              <p className="text-xl font-bold text-white">
                {(stats?.subjectStats?.reduce((acc, s) => acc + s.attendance, 0) / (stats?.subjectStats?.length || 1)).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyAttendance;
