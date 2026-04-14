const Class = require('../models/Class');

// @desc    Get all classes
// @route   GET /api/classes
// @access  Private
exports.getClasses = async (req, res, next) => {
  try {
    let query;

    // Students see only their classes, teachers see only their assigned classes, admins see all
    if (req.user.role === 'admin') {
      query = Class.find().populate('teacher', 'name email').populate('students', 'name email');
    } else if (req.user.role === 'teacher') {
      query = Class.find({ teacher: req.user.id }).populate('students', 'name email');
    } else {
      query = Class.find({ students: req.user.id }).populate('teacher', 'name email');
    }

    const classes = await query;
    res.status(200).json({ success: true, count: classes.length, data: classes });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single class
// @route   GET /api/classes/:id
// @access  Private
exports.getClass = async (req, res, next) => {
  try {
    const classItem = await Class.findById(req.params.id)
      .populate('teacher', 'name email')
      .populate('students', 'name email');

    if (!classItem) {
      return res.status(404).json({ success: false, error: 'Class not found' });
    }

    res.status(200).json({ success: true, data: classItem });
  } catch (err) {
    next(err);
  }
};

// @desc    Create class
// @route   POST /api/classes
// @access  Private/Admin
exports.createClass = async (req, res, next) => {
  try {
    const classItem = await Class.create(req.body);
    res.status(201).json({ success: true, data: classItem });
  } catch (err) {
    next(err);
  }
};

// @desc    Update class
// @route   PUT /api/classes/:id
// @access  Private/Admin
exports.updateClass = async (req, res, next) => {
  try {
    const classItem = await Class.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.status(200).json({ success: true, data: classItem });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete class
// @route   DELETE /api/classes/:id
// @access  Private/Admin
exports.deleteClass = async (req, res, next) => {
  try {
    await Class.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};
