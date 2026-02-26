const prisma = require('../config/prisma');

// @desc  Get admin dashboard stats
const getDashboardStats = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const [totalStudents, totalBuses, totalRoutes, totalDrivers, todayPresent, todayAbsent, recentTaps] = await Promise.all([
            prisma.student.count(),
            prisma.bus.count({ where: { isActive: true } }),
            prisma.route.count({ where: { isActive: true } }),
            prisma.driver.count(),
            prisma.attendance.count({ where: { date: today, status: 'PRESENT' } }),
            prisma.attendance.count({ where: { date: today, status: 'ABSENT' } }),
            prisma.tapLog.findMany({
                orderBy: { tapTime: 'desc' }, take: 10,
                include: { student: { include: { user: { select: { name: true } } } }, bus: { select: { busNumber: true } } },
            }),
        ]);

        res.json({
            success: true,
            data: {
                totalStudents, totalBuses, totalRoutes, totalDrivers,
                todayAttendance: { present: todayPresent, absent: todayAbsent, notRecorded: totalStudents - todayPresent - todayAbsent },
                recentTaps,
            },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get bus utilization
const getBusUtilization = async (req, res) => {
    try {
        const buses = await prisma.bus.findMany({
            include: { _count: { select: { assignments: true } } },
        });
        const data = buses.map(b => ({
            busNumber: b.busNumber,
            capacity: b.capacity,
            assigned: b._count.assignments,
            available: b.capacity - b._count.assignments,
            utilization: Math.round((b._count.assignments / b.capacity) * 100),
        }));
        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get attendance report for a date range
const getAttendanceReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const start = startDate ? new Date(startDate) : new Date(new Date().setDate(1));
        const end = endDate ? new Date(endDate) : new Date();
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);

        const attendance = await prisma.attendance.groupBy({
            by: ['date', 'status'],
            where: { date: { gte: start, lte: end } },
            _count: { status: true },
            orderBy: { date: 'asc' },
        });

        res.json({ success: true, data: attendance, range: { start, end } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getDashboardStats, getBusUtilization, getAttendanceReport };
