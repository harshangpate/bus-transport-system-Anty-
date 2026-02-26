const prisma = require('../config/prisma');

// @desc  Get daily attendance for a date
const getDailyAttendance = async (req, res) => {
    try {
        const { date, busId } = req.query;
        const targetDate = date ? new Date(date) : new Date();
        targetDate.setHours(0, 0, 0, 0);

        const where = { date: targetDate };
        if (busId) where.morningBusId = parseInt(busId);

        const attendance = await prisma.attendance.findMany({
            where,
            include: {
                student: {
                    include: {
                        user: { select: { name: true } },
                        busAssignment: { include: { bus: { select: { busNumber: true } } } },
                    },
                },
            },
            orderBy: { student: { studentCode: 'asc' } },
        });
        res.json({ success: true, data: attendance, date: targetDate });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get student attendance history
const getStudentAttendance = async (req, res) => {
    try {
        const { studentId } = req.params;
        const { month, year } = req.query;

        const where = { studentId: parseInt(studentId) };
        if (month && year) {
            const start = new Date(year, month - 1, 1);
            const end = new Date(year, month, 0);
            where.date = { gte: start, lte: end };
        }

        const attendance = await prisma.attendance.findMany({
            where, orderBy: { date: 'desc' }, take: 60,
        });

        const stats = {
            total: attendance.length,
            present: attendance.filter(a => a.status === 'PRESENT').length,
            absent: attendance.filter(a => a.status === 'ABSENT').length,
            halfDay: attendance.filter(a => a.status === 'HALF_DAY').length,
        };

        res.json({ success: true, data: attendance, stats });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get attendance summary
const getAttendanceSummary = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const [todayPresent, todayAbsent, totalStudents] = await Promise.all([
            prisma.attendance.count({ where: { date: today, status: 'PRESENT' } }),
            prisma.attendance.count({ where: { date: today, status: 'ABSENT' } }),
            prisma.student.count(),
        ]);

        const notRecorded = totalStudents - todayPresent - todayAbsent;

        res.json({
            success: true,
            data: { date: today, totalStudents, present: todayPresent, absent: todayAbsent, notRecorded },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getDailyAttendance, getStudentAttendance, getAttendanceSummary };
