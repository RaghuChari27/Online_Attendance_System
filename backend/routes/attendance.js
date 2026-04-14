const express = require('express');
const {
  markAttendance,
  getAttendance,
  updateAttendance,
} = require('../controllers/attendance');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/').get(getAttendance).post(authorize('teacher', 'admin'), markAttendance);
router.route('/:id').put(authorize('teacher', 'admin'), updateAttendance);

module.exports = router;
