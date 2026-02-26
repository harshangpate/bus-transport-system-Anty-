const prisma = require('../config/prisma');

// Normalize card UID — strips colons, spaces, dashes and uppercases
// NFC Tools Pro sends: "04:37:5B:BA:6C:6F:80"
// Database stores:     "04375BBA6C6F80"
const normalizeUid = (uid) => String(uid).replace(/[:\s-]/g, '').toUpperCase();

// Core NFC tap logic — handles morning and evening eligibility
const processNfcTap = async (rawUid, busId, direction) => {
    const cardUid = normalizeUid(rawUid);
    const busIdInt = parseInt(busId);

    // Find the card
    const card = await prisma.nfcCard.findUnique({
        where: { cardUid },
        include: { student: { include: { busAssignment: true } } },
    });

    if (!card || !card.isActive) {
        return { valid: false, reason: `Card not found or inactive. (UID: ${cardUid})` };
    }

    // Check bus assignment
    const student = card.student;
    if (!student.busAssignment || student.busAssignment.busId !== busIdInt) {
        return { valid: false, reason: `Student not assigned to bus ${busIdInt}.`, studentId: student.id };
    }

    // Evening eligibility check
    if (direction === 'OUT') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const attendance = await prisma.attendance.findUnique({
            where: { studentId_date: { studentId: student.id, date: today } },
        });
        if (!attendance || !attendance.morningTap) {
            return { valid: false, reason: 'Not eligible: Did not tap in the morning.', studentId: student.id };
        }
    }

    return { valid: true, studentId: student.id, cardUid };
};

// @desc  Process tap event — called by real NFC reader OR admin simulator
const tapCard = async (req, res) => {
    try {
        const { cardUid: rawUid, busId, direction } = req.body;
        if (!rawUid || !busId || !direction) {
            return res.status(400).json({ success: false, message: 'cardUid, busId, and direction are required.' });
        }

        const cardUid = normalizeUid(rawUid); // normalize before logging
        const result = await processNfcTap(rawUid, busId, direction);

        // Log the tap
        const tapLog = await prisma.tapLog.create({
            data: {
                cardUid,
                studentId: result.studentId || 0,
                busId: parseInt(busId),
                direction,
                isValid: result.valid,
                invalidReason: result.valid ? null : result.reason,
            },
        });

        // Update attendance if valid
        if (result.valid) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const updateData = direction === 'IN'
                ? { morningTap: new Date(), morningBusId: parseInt(busId), status: 'PRESENT' }
                : { eveningTap: new Date(), eveningBusId: parseInt(busId) };

            await prisma.attendance.upsert({
                where: { studentId_date: { studentId: result.studentId, date: today } },
                update: updateData,
                create: { studentId: result.studentId, date: today, ...updateData },
            });
        }

        res.json({
            success: true,
            valid: result.valid,
            message: result.valid ? `✅ Tap ${direction} successful!` : `❌ ${result.reason}`,
            tapLogId: tapLog.id,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Simulate a tap from admin panel (same logic as tapCard)
const simulateTap = async (req, res) => {
    return tapCard(req, res);
};

// @desc  Assign NFC card to student
const assignCard = async (req, res) => {
    try {
        const { cardUid: rawUid, studentId } = req.body;
        const cardUid = normalizeUid(rawUid);

        const existing = await prisma.nfcCard.findUnique({ where: { cardUid } });
        if (existing) return res.status(400).json({ success: false, message: 'Card UID already assigned.' });

        const studentCard = await prisma.student.findUnique({ where: { id: parseInt(studentId) }, include: { nfcCard: true } });
        if (!studentCard) return res.status(404).json({ success: false, message: 'Student not found.' });
        if (studentCard.nfcCard) return res.status(400).json({ success: false, message: 'Student already has a card.' });

        const card = await prisma.nfcCard.create({ data: { cardUid, studentId: parseInt(studentId) } });
        res.status(201).json({ success: true, message: 'Card assigned.', data: card });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Deactivate a card
const deactivateCard = async (req, res) => {
    try {
        const card = await prisma.nfcCard.update({
            where: { id: parseInt(req.params.id) },
            data: { isActive: false },
        });
        res.json({ success: true, message: 'Card deactivated.', data: card });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc  Get all cards
const getAllCards = async (req, res) => {
    try {
        const cards = await prisma.nfcCard.findMany({
            include: { student: { include: { user: { select: { name: true } } } } },
            orderBy: { issuedAt: 'desc' },
        });
        res.json({ success: true, data: cards });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { tapCard, simulateTap, assignCard, deactivateCard, getAllCards };
