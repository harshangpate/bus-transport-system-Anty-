const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create admin user
    const adminPassword = await bcrypt.hash('Admin@123', 12);
    const admin = await prisma.user.upsert({
        where: { email: 'admin@bustransport.com' },
        update: {},
        create: {
            name: 'System Admin',
            email: 'admin@bustransport.com',
            password: adminPassword,
            role: 'ADMIN',
            phone: '9999999999',
        },
    });
    console.log('✅ Admin created:', admin.email);

    // Create a driver
    const driverPassword = await bcrypt.hash('Driver@123', 12);
    const driverUser = await prisma.user.upsert({
        where: { email: 'driver1@bustransport.com' },
        update: {},
        create: {
            name: 'Ramesh Kumar',
            email: 'driver1@bustransport.com',
            password: driverPassword,
            role: 'DRIVER',
            phone: '8888888888',
            driver: {
                create: {
                    licenseNumber: 'MH12AB1234',
                    experience: 5,
                    phone: '8888888888',
                },
            },
        },
        include: { driver: true },
    });
    console.log('✅ Driver created:', driverUser.email);

    // Create a bus
    const bus = await prisma.bus.upsert({
        where: { busNumber: 'BUS-001' },
        update: {},
        create: {
            busNumber: 'BUS-001',
            plateNumber: 'MH12CD5678',
            capacity: 40,
            model: 'Tata Starbus',
            driverId: driverUser.driver.id,
        },
    });
    console.log('✅ Bus created:', bus.busNumber);

    // Create a route
    const route = await prisma.route.create({
        data: {
            name: 'City Center to College',
            startPoint: 'City Center Bus Stop',
            endPoint: 'College Gate',
            stops: [
                { name: 'City Center', lat: 18.5204, lng: 73.8567, order: 1, arrivalTime: '07:00' },
                { name: 'Railway Station', lat: 18.5280, lng: 73.8742, order: 2, arrivalTime: '07:15' },
                { name: 'Market Square', lat: 18.5340, lng: 73.8820, order: 3, arrivalTime: '07:25' },
                { name: 'College Gate', lat: 18.5420, lng: 73.8900, order: 4, arrivalTime: '07:40' },
            ],
            shift: 'MORNING',
            departureTime: '07:00',
            buses: { create: [{ busId: bus.id }] },
        },
    });
    console.log('✅ Route created:', route.name);

    // Create sample students
    const studentPassword = await bcrypt.hash('Student@123', 12);
    const studentsData = [
        { name: 'Harsh Patel', email: 'harsh@student.com', roll: 'CS2024001', address: 'City Center', year: '3rd', branch: 'CSE' },
        { name: 'Priya Sharma', email: 'priya@student.com', roll: 'CS2024002', address: 'Railway Station', year: '3rd', branch: 'CSE' },
        { name: 'Rahul Verma', email: 'rahul@student.com', roll: 'CS2024003', address: 'Market Square', year: '2nd', branch: 'ECE' },
    ];

    for (let i = 0; i < studentsData.length; i++) {
        const s = studentsData[i];
        const studentUser = await prisma.user.upsert({
            where: { email: s.email },
            update: {},
            create: {
                name: s.name, email: s.email, password: studentPassword, role: 'STUDENT', phone: `700000000${i + 1}`,
                student: {
                    create: {
                        studentCode: `STU2024${String(i + 1).padStart(4, '0')}`,
                        rollNumber: s.roll,
                        address: s.address,
                        year: s.year,
                        branch: s.branch,
                        parentName: `Parent of ${s.name}`,
                        parentPhone: `800000000${i + 1}`,
                    },
                },
            },
            include: { student: true },
        });

        // Assign to bus
        const existingAssignment = await prisma.busAssignment.findUnique({ where: { studentId: studentUser.student.id } });
        if (!existingAssignment) {
            await prisma.busAssignment.create({
                data: { studentId: studentUser.student.id, busId: bus.id, seatNumber: i + 1 },
            });
        }

        // Assign NFC card
        const cardUid = `NFC${String(i + 1).padStart(6, '0')}`;
        const existingCard = await prisma.nfcCard.findUnique({ where: { cardUid } });
        if (!existingCard) {
            await prisma.nfcCard.create({ data: { cardUid, studentId: studentUser.student.id } });
        }

        console.log(`✅ Student created: ${s.name} | Card: ${cardUid} | Seat: ${i + 1}`);
    }

    console.log('\n🎉 Database seeded successfully!');
    console.log('📋 Login Credentials:');
    console.log('   Admin:   admin@bustransport.com / Admin@123');
    console.log('   Driver:  driver1@bustransport.com / Driver@123');
    console.log('   Student: harsh@student.com / Student@123');
}

main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(async () => { await prisma.$disconnect(); });
