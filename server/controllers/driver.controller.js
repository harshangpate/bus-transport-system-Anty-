const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');

const getAllDrivers = async (req, res) => {
    try {
        const drivers = await prisma.driver.findMany({
            include: {
                user: { select: { name: true, email: true, phone: true, isActive: true } },
                bus: { select: { busNumber: true, capacity: true } },
            },
        });
        res.json({ success: true, data: drivers });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const createDriver = async (req, res) => {
    try {
        const { name, email, password, phone, licenseNumber, experience } = req.body;
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) return res.status(400).json({ success: false, message: 'Email already registered.' });

        const hashedPassword = await bcrypt.hash(password || 'Driver@123', 12);
        const user = await prisma.user.create({
            data: {
                name, email, password: hashedPassword, role: 'DRIVER', phone,
                driver: { create: { licenseNumber, experience: experience ? parseInt(experience) : null, phone } },
            },
            include: { driver: true },
        });
        res.status(201).json({ success: true, message: 'Driver created.', data: { userId: user.id, driverId: user.driver.id } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateDriver = async (req, res) => {
    try {
        const { name, phone, licenseNumber, experience } = req.body;
        const driver = await prisma.driver.findUnique({ where: { id: parseInt(req.params.id) } });
        if (!driver) return res.status(404).json({ success: false, message: 'Driver not found.' });
        await Promise.all([
            prisma.user.update({ where: { id: driver.userId }, data: { name, phone } }),
            prisma.driver.update({ where: { id: driver.id }, data: { licenseNumber, experience: experience ? parseInt(experience) : undefined, phone } }),
        ]);
        res.json({ success: true, message: 'Driver updated.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteDriver = async (req, res) => {
    try {
        const driver = await prisma.driver.findUnique({ where: { id: parseInt(req.params.id) } });
        if (!driver) return res.status(404).json({ success: false, message: 'Driver not found.' });
        await prisma.user.delete({ where: { id: driver.userId } });
        res.json({ success: true, message: 'Driver deleted.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getDriverProfile = async (req, res) => {
    try {
        const driver = await prisma.driver.findUnique({
            where: { userId: req.user.id },
            include: {
                user: { select: { name: true, email: true, phone: true } },
                bus: {
                    include: {
                        routes: { include: { route: true } },
                        assignments: { include: { student: { include: { user: { select: { name: true, phone: true } }, nfcCard: true } } } },
                    },
                },
            },
        });
        if (!driver) return res.status(404).json({ success: false, message: 'Driver profile not found.' });
        res.json({ success: true, data: driver });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getAllDrivers, createDriver, updateDriver, deleteDriver, getDriverProfile };
