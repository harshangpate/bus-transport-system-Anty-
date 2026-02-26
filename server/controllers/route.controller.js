const prisma = require('../config/prisma');

const getAllRoutes = async (req, res) => {
    try {
        const routes = await prisma.route.findMany({
            include: { buses: { include: { bus: { select: { busNumber: true, capacity: true } } } } },
            orderBy: { id: 'asc' },
        });
        res.json({ success: true, data: routes });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getRouteById = async (req, res) => {
    try {
        const route = await prisma.route.findUnique({
            where: { id: parseInt(req.params.id) },
            include: { buses: { include: { bus: true } } },
        });
        if (!route) return res.status(404).json({ success: false, message: 'Route not found.' });
        res.json({ success: true, data: route });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const createRoute = async (req, res) => {
    try {
        const { name, startPoint, endPoint, stops, shift, departureTime } = req.body;
        const route = await prisma.route.create({
            data: { name, startPoint, endPoint, stops: stops || [], shift: shift || 'MORNING', departureTime },
        });
        res.status(201).json({ success: true, message: 'Route created successfully.', data: route });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateRoute = async (req, res) => {
    try {
        const route = await prisma.route.update({
            where: { id: parseInt(req.params.id) },
            data: req.body,
        });
        res.json({ success: true, message: 'Route updated.', data: route });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteRoute = async (req, res) => {
    try {
        await prisma.route.delete({ where: { id: parseInt(req.params.id) } });
        res.json({ success: true, message: 'Route deleted.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getAllRoutes, getRouteById, createRoute, updateRoute, deleteRoute };
