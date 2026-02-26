const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');

const generateStudentCode = async () => {
    const count = await prisma.student.count();
    return `STU${new Date().getFullYear()}${String(count + 1).padStart(4, '0')}`;
};

// @desc  Get all students
const getAllStudents = async (req, res) => {
    try {
        const { search, busId, page = 1, limit = 20 } = req.query;
        const where = {};
        if (search) {
            where.OR = [
                { user: { name: { contains: search } } },
                { studentCode: { contains: search } },
                { rollNumber: { contains: search } },
            ];
        }
        if (busId) {
            where.busAssignment = { busId: parseInt(busId) };
        }
        const [students, total] = await Promise.all([
            prisma.student.findMany({
                where, skip: (page - 1) * limit, take: parseInt(limit),
                include: {
                    user: { select: { name: true, email: true, phone: true, isActive: true } },
                    nfcCard: true,
                    busAssignment: { include: { bus: { select: { busNumber: true } } } },
                },
                orderBy: { id: 'desc' },
            }),
            prisma.student.count({ where }),
        ]);
        res.json({ success: true, data: students, pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get student by ID
const getStudentById = async (req, res) => {
    try {
        const student = await prisma.student.findUnique({
            where: { id: parseInt(req.params.id) },
            include: {
                user: { select: { name: true, email: true, phone: true, isActive: true } },
                nfcCard: true,
                busAssignment: { include: { bus: { include: { routes: { include: { route: true } } } } } },
                attendance: { orderBy: { date: 'desc' }, take: 10 },
            },
        });
        if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });
        res.json({ success: true, data: student });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Create student (also creates user account)
const createStudent = async (req, res) => {
    try {
        const { name, email, password, phone, rollNumber, address, parentName, parentPhone, parentEmail, year, branch } = req.body;
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) return res.status(400).json({ success: false, message: 'Email already registered.' });

        const hashedPassword = await bcrypt.hash(password || 'Student@123', 12);
        const studentCode = await generateStudentCode();

        const user = await prisma.user.create({
            data: {
                name, email, password: hashedPassword, role: 'STUDENT', phone,
                student: {
                    create: { studentCode, rollNumber, address, parentName, parentPhone, parentEmail, year, branch },
                },
            },
            include: { student: true },
        });

        res.status(201).json({
            success: true, message: 'Student created successfully.',
            data: { userId: user.id, studentId: user.student.id, studentCode, name, email },
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Update student
const updateStudent = async (req, res) => {
    try {
        const { name, phone, address, parentName, parentPhone, parentEmail, year, branch } = req.body;
        const student = await prisma.student.findUnique({ where: { id: parseInt(req.params.id) } });
        if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

        await Promise.all([
            prisma.user.update({ where: { id: student.userId }, data: { name, phone } }),
            prisma.student.update({ where: { id: student.id }, data: { address, parentName, parentPhone, parentEmail, year, branch } }),
        ]);
        res.json({ success: true, message: 'Student updated successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Delete student
const deleteStudent = async (req, res) => {
    try {
        const student = await prisma.student.findUnique({ where: { id: parseInt(req.params.id) } });
        if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });
        await prisma.user.delete({ where: { id: student.userId } });
        res.json({ success: true, message: 'Student deleted successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get student own profile (student role)
const getStudentProfile = async (req, res) => {
    try {
        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
            include: {
                user: { select: { name: true, email: true, phone: true } },
                nfcCard: { select: { cardUid: true, isActive: true, issuedAt: true } },
                busAssignment: {
                    include: {
                        bus: { include: { driver: { include: { user: { select: { name: true, phone: true } } } }, routes: { include: { route: true } } } },
                    },
                },
                attendance: { orderBy: { date: 'desc' }, take: 30 },
            },
        });
        if (!student) return res.status(404).json({ success: false, message: 'Student profile not found.' });
        res.json({ success: true, data: student });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent, getStudentProfile };
