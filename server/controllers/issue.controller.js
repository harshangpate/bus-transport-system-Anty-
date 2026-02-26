const prisma = require('../config/prisma');

const reportIssue = async (req, res) => {
    try {
        const { busId, type, description, severity } = req.body;
        const issue = await prisma.busIssue.create({
            data: { busId: parseInt(busId), type, description, severity: severity || 'MEDIUM' },
        });
        res.status(201).json({ success: true, message: 'Issue reported.', data: issue });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getIssues = async (req, res) => {
    try {
        const { status } = req.query;
        const issues = await prisma.busIssue.findMany({
            where: status ? { status } : {},
            include: { bus: { select: { busNumber: true } } },
            orderBy: { reportedAt: 'desc' },
        });
        res.json({ success: true, data: issues });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateIssueStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const issue = await prisma.busIssue.update({
            where: { id: parseInt(req.params.id) },
            data: { status, resolvedAt: status === 'RESOLVED' ? new Date() : undefined },
        });
        res.json({ success: true, message: 'Issue status updated.', data: issue });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { reportIssue, getIssues, updateIssueStatus };
