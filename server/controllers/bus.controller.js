const prisma = require('../config/prisma');

// @desc  Get all buses
const getAllBuses = async (req, res) => {
    try {
        const buses = await prisma.bus.findMany({
            include: {
                driver: { include: { user: { select: { name: true, phone: true } } } },
                routes: { include: { route: true } },
                _count: { select: { assignments: true } },
            },
            orderBy: { id: 'asc' },
        });
        res.json({ success: true, data: buses });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get bus by ID
const getBusById = async (req, res) => {
    try {
        const bus = await prisma.bus.findUnique({
            where: { id: parseInt(req.params.id) },
            include: {
                driver: { include: { user: { select: { name: true, phone: true, email: true } } } },
                routes: { include: { route: true } },
                assignments: { include: { student: { include: { user: { select: { name: true } } } } } },
                _count: { select: { assignments: true } },
            },
        });
        if (!bus) return res.status(404).json({ success: false, message: 'Bus not found.' });
        res.json({ success: true, data: bus });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get students for a bus
const getBusStudents = async (req, res) => {
    try {
        const assignments = await prisma.busAssignment.findMany({
            where: { busId: parseInt(req.params.id) },
            include: {
                student: {
                    include: {
                        user: { select: { name: true, phone: true } },
                        nfcCard: { select: { cardUid: true, isActive: true } },
                    },
                },
            },
            orderBy: { seatNumber: 'asc' },
        });
        res.json({ success: true, data: assignments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Create bus
const createBus = async (req, res) => {
    try {
        const { busNumber, plateNumber, capacity, model, driverId, routeIds } = req.body;
        const existing = await prisma.bus.findUnique({ where: { busNumber } });
        if (existing) return res.status(400).json({ success: false, message: 'Bus number already exists.' });

        const bus = await prisma.bus.create({
            data: {
                busNumber, plateNumber, capacity: parseInt(capacity), model,
                driverId: driverId ? parseInt(driverId) : null,
                routes: routeIds ? { create: routeIds.map(rid => ({ routeId: parseInt(rid) })) } : undefined,
            },
        });
        res.status(201).json({ success: true, message: 'Bus created successfully.', data: bus });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Update bus
const updateBus = async (req, res) => {
    try {
        const { busNumber, plateNumber, capacity, model, driverId, isActive } = req.body;
        const bus = await prisma.bus.update({
            where: { id: parseInt(req.params.id) },
            data: { busNumber, plateNumber, capacity: capacity ? parseInt(capacity) : undefined, model, driverId: driverId ? parseInt(driverId) : null, isActive },
        });
        res.json({ success: true, message: 'Bus updated successfully.', data: bus });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Delete bus
const deleteBus = async (req, res) => {
    try {
        await prisma.bus.delete({ where: { id: parseInt(req.params.id) } });
        res.json({ success: true, message: 'Bus deleted successfully.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getAllBuses, getBusById, createBus, updateBus, deleteBus, getBusStudents };
