import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Calendar,
  ChevronRight,
  Save,
  Users,
  AlertCircle
} from 'lucide-react';

const MarkAttendance = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({}); // { studentId: status }
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const res = await api.get('/classes');
      setClasses(res.data.data);
    } catch (err) {
      console.error('Error fetching classes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectClass = async (cls) => {
    setLoading(true);
    setSelectedClass(cls);
    setStudents(cls.students || []);
    // Initialize all as present
    const initial = {};
    cls.students.forEach(s => initial[s._id] = 'present');
    setAttendance(initial);
    setLoading(false);
    setMessage(null);
  };

  const updateStatus = (studentId, status) => {
    setAttendance({ ...attendance, [studentId]: status });
  };

  const handleSubmit = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const records = Object.keys(attendance).map(studentId => ({
        student: studentId,
        status: attendance[studentId]
      }));

      await api.post('/attendance', {
        classId: selectedClass._id,
        date,
        records
      });

      setMessage({ type: 'success', text: 'Attendance recorded successfully!' });
      // Reset after success
      setTimeout(() => {
        setSelectedClass(null);
        setMessage(null);
      }, 2000);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to save attendance' });
    } finally {
      setSaving(false);
    }
  };

  if (loading && classes.length === 0) return (
    <div className="flex h-96 items-center justify-center text-slate-500">Loading your classes...</div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Mark Attendance</h1>
          <p className="text-slate-400">Select a class to begin marking presence</p>
        </div>
        {selectedClass && (
          <div className="flex items-center gap-3 bg-slate-900 border border-white/10 rounded-xl px-4 py-2">
            <Calendar className="h-4 w-4 text-primary-400" />
            <input 
              type="date"
              className="bg-transparent text-sm text-white border-none focus:ring-0"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        )}
      </div>

      {!selectedClass ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {classes.length === 0 ? (
            <div className="col-span-full py-12 text-center bg-slate-900/50 rounded-2xl border border-white/10">
              <Users className="h-12 w-12 text-slate-700 mx-auto mb-4" />
              <p className="text-slate-400">No classes assigned to you yet.</p>
            </div>
          ) : classes.map((cls) => (
            <button 
              key={cls._id}
              onClick={() => handleSelectClass(cls)}
              className="flex items-center justify-between p-6 rounded-2xl border border-white/10 bg-slate-900/50 hover:border-primary-500/50 transition-all group"
            >
              <div className="text-left">
                <h3 className="font-bold text-white">{cls.name}</h3>
                <p className="text-sm text-slate-400">{cls.subject}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-600 group-hover:text-primary-400 transition-colors" />
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-primary-500/10 border border-primary-500/20 rounded-2xl p-6">
            <div>
              <p className="text-xs font-bold text-primary-400 uppercase tracking-widest mb-1">Marking Attendance for</p>
              <h2 className="text-xl font-bold text-white">{selectedClass.name} - {selectedClass.subject}</h2>
              <p className="text-sm text-slate-400 mt-1">{students.length} students enrolled</p>
            </div>
            <button 
              onClick={() => setSelectedClass(null)}
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              Change Class
            </button>
          </div>

          {message && (
            <div className={`p-4 rounded-xl flex items-center gap-3 border ${
              message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
              <AlertCircle className="h-5 w-5" />
              <p className="text-sm font-medium">{message.text}</p>
            </div>
          )}

          <div className="rounded-2xl border border-white/10 bg-slate-900/50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Student Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {students.map((student) => (
                    <tr key={student._id}>
                      <td className="px-6 py-4 font-medium text-white">{student.name}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => updateStatus(student._id, 'present')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all ${
                              attendance[student._id] === 'present' 
                                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' 
                                : 'bg-transparent border-white/5 text-slate-500 opacity-40 grayscale hover:opacity-100'
                            }`}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span className="text-xs font-bold">Present</span>
                          </button>
                          
                          <button 
                            onClick={() => updateStatus(student._id, 'absent')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all ${
                              attendance[student._id] === 'absent' 
                                ? 'bg-red-500/20 border-red-500/50 text-red-400' 
                                : 'bg-transparent border-white/5 text-slate-500 opacity-40 grayscale hover:opacity-100'
                            }`}
                          >
                            <XCircle className="h-4 w-4" />
                            <span className="text-xs font-bold">Absent</span>
                          </button>

                          <button 
                            onClick={() => updateStatus(student._id, 'late')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all ${
                              attendance[student._id] === 'late' 
                                ? 'bg-amber-500/20 border-amber-500/50 text-amber-400' 
                                : 'bg-transparent border-white/5 text-slate-500 opacity-40 grayscale hover:opacity-100'
                            }`}
                          >
                            <Clock className="h-4 w-4" />
                            <span className="text-xs font-bold">Late</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button 
              onClick={handleSubmit}
              disabled={saving}
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary-600/20 transition-all disabled:opacity-50"
            >
              {saving ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <>
                  <Save className="h-5 w-5" />
                  Save Attendance
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarkAttendance;
