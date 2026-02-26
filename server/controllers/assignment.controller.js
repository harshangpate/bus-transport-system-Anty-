const prisma = require('../config/prisma');

const getAssignments = async (req, res) => {
    try {
        const assignments = await prisma.busAssignment.findMany({
            include: {
                student: { include: { user: { select: { name: true, email: true } } } },
                bus: { select: { busNumber: true, capacity: true } },
            },
            orderBy: { busId: 'asc' },
        });
        res.json({ success: true, data: assignments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const assignStudentToBus = async (req, res) => {
    try {
        const { studentId, busId, seatNumber } = req.body;

        // Check if student already assigned
        const existingStudent = await prisma.busAssignment.findUnique({ where: { studentId: parseInt(studentId) } });
        if (existingStudent) return res.status(400).json({ success: false, message: 'Student already assigned to a bus.' });

        // Check seat availability
        const bus = await prisma.bus.findUnique({ where: { id: parseInt(busId) }, include: { _count: { select: { assignments: true } } } });
        if (!bus) return res.status(404).json({ success: false, message: 'Bus not found.' });
        if (bus._count.assignments >= bus.capacity) {
            return res.status(400).json({ success: false, message: `Bus is full. Capacity: ${bus.capacity}` });
        }

        // Check seat number not taken
        const seatTaken = await prisma.busAssignment.findFirst({ where: { busId: parseInt(busId), seatNumber: parseInt(seatNumber) } });
        if (seatTaken) return res.status(400).json({ success: false, message: `Seat ${seatNumber} is already taken.` });

        const assignment = await prisma.busAssignment.create({
            data: { studentId: parseInt(studentId), busId: parseInt(busId), seatNumber: parseInt(seatNumber) },
        });
        res.status(201).json({ success: true, message: 'Student assigned to bus.', data: assignment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateAssignment = async (req, res) => {
    try {
        const { busId, seatNumber } = req.body;
        const assignment = await prisma.busAssignment.update({
            where: { id: parseInt(req.params.id) },
            data: { busId: busId ? parseInt(busId) : undefined, seatNumber: seatNumber ? parseInt(seatNumber) : undefined },
        });
        res.json({ success: true, message: 'Assignment updated.', data: assignment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const removeAssignment = async (req, res) => {
    try {
        await prisma.busAssignment.delete({ where: { id: parseInt(req.params.id) } });
        res.json({ success: true, message: 'Assignment removed.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getAssignments, assignStudentToBus, updateAssignment, removeAssignment };
