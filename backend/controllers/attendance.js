const Attendance = require('../models/Attendance');
const Class = require('../models/Class');

// @desc    Mark attendance for a class
// @route   POST /api/attendance
// @access  Private/Teacher
exports.markAttendance = async (req, res, next) => {
  try {
    const { classId, date, records } = req.body;

    // Check if class exists
    const classItem = await Class.findById(classId);
    if (!classItem) {
      return res.status(404).json({ success: false, error: 'Class not found' });
    }

    // Check if user is the teacher of this class or admin
    if (classItem.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, error: 'Not authorized to mark attendance for this class' });
    }

    // Create attendance record
    const attendance = await Attendance.create({
      classId,
      date,
      records,
      markedBy: req.user.id,
    });

    res.status(201).json({ success: true, data: attendance });
  } catch (err) {
    next(err);
  }
};

// @desc    Get attendance records
// @route   GET /api/attendance
// @access  Private
exports.getAttendance = async (req, res, next) => {
  try {
    let query;

    // Filter based on classId if provided
    const filter = {};
    if (req.query.classId) filter.classId = req.query.classId;

    if (req.user.role === 'admin') {
      query = Attendance.find(filter).populate('classId', 'name subject').populate('markedBy', 'name');
    } else if (req.user.role === 'teacher') {
      // Teachers see attendance they marked or for their classes
      const teacherClasses = await Class.find({ teacher: req.user.id }).select('_id');
      const classIds = teacherClasses.map(c => c._id);
      query = Attendance.find({ 
        ...filter, 
        classId: { $in: classIds } 
      }).populate('classId', 'name subject').populate('markedBy', 'name');
    } else {
      // Students see only their own attendance records
      query = Attendance.find({ 
        ...filter, 
        'records.student': req.user.id 
      }).populate('classId', 'name subject').populate('markedBy', 'name');
      
      // Post-process to filter individual student record only (optional but better for privacy)
    }

    const attendance = await query;
    res.status(200).json({ success: true, count: attendance.length, data: attendance });
  } catch (err) {
    next(err);
  }
};

// @desc    Update attendance
// @route   PUT /api/attendance/:id
// @access  Private/Teacher/Admin
exports.updateAttendance = async (req, res, next) => {
  try {
    let attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({ success: false, error: 'Attendance record not found' });
    }

    // Check authorization
    if (attendance.markedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ success: false, error: 'Not authorized to update this record' });
    }

    attendance = await Attendance.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: attendance });
  } catch (err) {
    next(err);
  }
};
