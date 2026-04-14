const Attendance = require('../models/Attendance');
const Class = require('../models/Class');
const User = require('../models/User');

// @desc    Get dashboard analytics
// @route   GET /api/analytics
// @access  Private
exports.getDashboardStats = async (req, res, next) => {
  try {
    let stats = {};

    if (req.user.role === 'admin') {
      const totalStudents = await User.countDocuments({ role: 'student' });
      const totalTeachers = await User.countDocuments({ role: 'teacher' });
      const totalClasses = await Class.countDocuments();
      
      // Calculate overall attendance % (naive average of all records)
      const allAttendance = await Attendance.find();
      let totalPresence = 0;
      let totalRecords = 0;

      allAttendance.forEach(a => {
        a.records.forEach(r => {
          totalRecords++;
          if (r.status === 'present') totalPresence++;
        });
      });

      const overallAttendance = totalRecords > 0 ? (totalPresence / totalRecords) * 100 : 0;

      stats = { totalStudents, totalTeachers, totalClasses, overallAttendance };

    } else if (req.user.role === 'teacher') {
      const myClasses = await Class.find({ teacher: req.user.id });
      const classIds = myClasses.map(c => c._id);
      
      const classStats = [];
      for (const cls of myClasses) {
        const attendRecords = await Attendance.find({ classId: cls._id });
        let clsPresence = 0;
        let clsTotal = 0;
        
        attendRecords.forEach(a => {
          a.records.forEach(r => {
            clsTotal++;
            if (r.status === 'present') clsPresence++;
          });
        });

        classStats.push({
          className: cls.name,
          subject: cls.subject,
          attendancePercentage: clsTotal > 0 ? (clsPresence / clsTotal) * 100 : 0,
          totalSessions: attendRecords.length
        });
      }

      stats = { totalClasses: myClasses.length, classStats };

    } else {
      // Student Stats
      const myClasses = await Class.find({ students: req.user.id });
      const attendance = await Attendance.find({ 'records.student': req.user.id });
      
      const subjectStats = [];
      for (const cls of myClasses) {
        const clsAttendance = attendance.filter(a => a.classId.toString() === cls._id.toString());
        let presentCount = 0;
        
        clsAttendance.forEach(a => {
          const record = a.records.find(r => r.student.toString() === req.user.id.toString());
          if (record && record.status === 'present') presentCount++;
        });

        subjectStats.push({
          subject: cls.subject,
          attendance: clsAttendance.length > 0 ? (presentCount / clsAttendance.length) * 100 : 0,
          totalClasses: clsAttendance.length,
          present: presentCount
        });
      }

      stats = { subjectStats };
    }

    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
};
