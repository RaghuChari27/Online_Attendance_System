import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  BookOpen, 
  Search, 
  Trash2, 
  Edit,
  Plus,
  X,
  User,
  Users as UsersIcon
} from 'lucide-react';

const ManageClasses = () => {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', subject: '', teacher: '', students: [] });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [classRes, userRes] = await Promise.all([
        api.get('/classes'),
        api.get('/users')
      ]);
      setClasses(classRes.data.data);
      setTeachers(userRes.data.data.filter(u => u.role === 'teacher'));
      setStudents(userRes.data.data.filter(u => u.role === 'student'));
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/classes/${editingId}`, formData);
      } else {
        await api.post('/classes', formData);
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ name: '', subject: '', teacher: '', students: [] });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this class?')) {
      try {
        await api.delete(`/classes/${id}`);
        fetchData();
      } catch (err) {
        alert('Delete failed');
      }
    }
  };

  const startEdit = (cls) => {
    setEditingId(cls._id);
    setFormData({ 
      name: cls.name, 
      subject: cls.subject, 
      teacher: cls.teacher._id, 
      students: cls.students.map(s => s._id) 
    });
    setShowModal(true);
  };

  const toggleStudent = (studentId) => {
    const newStudents = formData.students.includes(studentId)
      ? formData.students.filter(id => id !== studentId)
      : [...formData.students, studentId];
    setFormData({ ...formData, students: newStudents });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Manage Classes</h1>
          <p className="text-slate-400">Total {classes.length} active classes</p>
        </div>
        <button 
          onClick={() => { setEditingId(null); setShowModal(true); }}
          className="flex items-center justify-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-500 transition-all"
        >
          <Plus className="h-5 w-5" />
          Create New Class
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <div className="col-span-full py-20 text-center text-slate-500 italic text-lg">Loading classes...</div>
        ) : classes.map((cls) => (
          <div key={cls._id} className="group relative rounded-2xl border border-white/10 bg-slate-900/50 p-6 backdrop-blur-xl transition-all hover:border-primary-500/50">
            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => startEdit(cls)} className="p-2 bg-slate-800 text-slate-400 hover:text-white rounded-lg border border-white/10">
                <Edit className="h-4 w-4" />
              </button>
              <button onClick={() => handleDelete(cls._id)} className="p-2 bg-slate-800 text-slate-400 hover:text-red-400 rounded-lg border border-white/10">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/10 text-primary-400 mb-4">
              <BookOpen className="h-6 w-6" />
            </div>
            
            <h3 className="text-lg font-bold text-white">{cls.name}</h3>
            <p className="text-primary-400 text-sm font-medium">{cls.subject}</p>
            
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <User className="h-4 w-4 text-slate-500" />
                <span>Teacher: <span className="text-slate-200">{cls.teacher?.name}</span></span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <UsersIcon className="h-4 w-4 text-slate-500" />
                <span>Enrolled: <span className="text-slate-200">{cls.students?.length} students</span></span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-slate-900 border border-white/10 rounded-2xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">{editingId ? 'Edit Class' : 'Create New Class'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white"><X className="h-6 w-6" /></button>
            </div>
            
            <form onSubmit={handleCreateOrUpdate} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Class Code (e.g. CS101)</label>
                  <input required
                    className="w-full bg-slate-800 border-white/10 rounded-xl py-2 px-4 text-white focus:ring-primary-500"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Subject Name</label>
                  <input required
                    className="w-full bg-slate-800 border-white/10 rounded-xl py-2 px-4 text-white focus:ring-primary-500"
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">Assign Teacher</label>
                <select required
                  className="w-full bg-slate-800 border-white/10 rounded-xl py-2 px-4 text-white focus:ring-primary-500"
                  value={formData.teacher}
                  onChange={(e) => setFormData({...formData, teacher: e.target.value})}
                >
                  <option value="">Select Teacher</option>
                  {teachers.map(t => <option key={t._id} value={t._id}>{t.name} ({t.email})</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Enroll Students ({formData.students.length} selected)</label>
                <div className="grid gap-2 sm:grid-cols-2 max-h-48 overflow-y-auto p-4 bg-slate-800/50 rounded-2xl border border-white/5">
                  {students.map(s => (
                    <label key={s._id} className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                      formData.students.includes(s._id) ? 'bg-primary-500/10 border-primary-500/50 text-white' : 'bg-transparent border-white/5 text-slate-400 opacity-60'
                    }`}>
                      <input 
                        type="checkbox" className="hidden"
                        checked={formData.students.includes(s._id)}
                        onChange={() => toggleStudent(s._id)}
                      />
                      <div className={`h-2 w-2 rounded-full ${formData.students.includes(s._id) ? 'bg-primary-500' : 'bg-slate-600'}`} />
                      <div className="text-sm truncate">
                        <p className="font-medium">{s.name}</p>
                        <p className="text-[10px] opacity-70">{s.email}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-all font-semibold">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-500 transition-all font-semibold shadow-lg shadow-primary-600/20">
                  {editingId ? 'Update Class' : 'Create Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageClasses;
