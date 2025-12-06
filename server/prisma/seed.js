const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('Starting database seed...');

    // Create parent agency
    const parentAgency = await prisma.agency.upsert({
        where: { id: 1 },
        update: {},
        create: {
            name_english: 'Maharashtra Public Works Department',
            short_code: 'MPWD',
            type: 'CENTRAL',
            parent_agency_id: null,
            city: 'Mumbai',
            state: 'Maharashtra',
            is_active: true
        }
    });

    console.log('Created parent agency:', parentAgency.name_english);

    // Create child agencies
    const circle1 = await prisma.agency.upsert({
        where: { id: 2 },
        update: {},
        create: {
            name_english: 'Mumbai Circle',
            short_code: 'MC',
            type: 'STATE',
            parent_agency_id: parentAgency.id,
            city: 'Mumbai',
            state: 'Maharashtra',
            is_active: true
        }
    });

    const circle2 = await prisma.agency.upsert({
        where: { id: 3 },
        update: {},
        create: {
            name_english: 'Pune Circle',
            short_code: 'PC',
            type: 'STATE',
            parent_agency_id: parentAgency.id,
            city: 'Pune',
            state: 'Maharashtra',
            is_active: true
        }
    });

    console.log('Created circles:', circle1.name_english, circle2.name_english);

    // Create division under Mumbai Circle
    const division1 = await prisma.agency.upsert({
        where: { id: 4 },
        update: {},
        create: {
            name_english: 'Mumbai Division 1',
            short_code: 'MD1',
            type: 'DISTRICT',
            parent_agency_id: circle1.id,
            city: 'Mumbai',
            state: 'Maharashtra',
            is_active: true
        }
    });

    console.log('Created division:', division1.name_english);

    // Create users
    const hashedPassword = await bcrypt.hash('password123', 10);

    const superAdmin = await prisma.user.upsert({
        where: { email: 'admin@mpwd.gov.in' },
        update: {},
        create: {
            name: 'Super Admin',
            email: 'admin@mpwd.gov.in',
            password_hash: hashedPassword,
            agency_id: parentAgency.id,
            role: 'SUPER_ADMIN',
            is_active: true
        }
    });

    const agencyAdmin = await prisma.user.upsert({
        where: { email: 'mumbai@mpwd.gov.in' },
        update: {},
        create: {
            name: 'Mumbai Circle Admin',
            email: 'mumbai@mpwd.gov.in',
            password_hash: hashedPassword,
            agency_id: circle1.id,
            role: 'AGENCY_ADMIN',
            is_active: true
        }
    });

    const agencyUser = await prisma.user.upsert({
        where: { email: 'user@mpwd.gov.in' },
        update: {},
        create: {
            name: 'Division User',
            email: 'user@mpwd.gov.in',
            password_hash: hashedPassword,
            agency_id: division1.id,
            role: 'AGENCY_USER',
            is_active: true
        }
    });

    console.log('Created users:', superAdmin.email, agencyAdmin.email, agencyUser.email);

    // Create a scheme
    const scheme = await prisma.scheme.upsert({
        where: { code: 'SCH001' },
        update: {},
        create: {
            name: 'Road Development Scheme 2024',
            code: 'SCH001',
            description: 'Infrastructure development for rural roads',
            amount: 50000000,
            status: 'ACTIVE'
        }
    });

    console.log('Created scheme:', scheme.name);

    // Create a project
    const project = await prisma.project.create({
        data: {
            scheme_id: scheme.id,
            name_english: 'Mumbai-Pune Highway Expansion',
            name_marathi: 'मुंबई-पुणे महामार्ग विस्तार',
            work_id: 'PROJ001',
            tender_number: 'TN2024001',
            estimated_cost: 25000000,
            status: 'IN_PROGRESS',
            start_date: new Date('2024-01-01'),
            agencies: {
                create: [
                    { agency_id: circle1.id, role: 'EXECUTING' },
                    { agency_id: division1.id, role: 'SUPERVISING' }
                ]
            }
        }
    });

    console.log('Created project:', project.name_english);

    // Create FD
    const fd = await prisma.fD.create({
        data: {
            project_id: project.id,
            fd_number: 'FD2024001',
            fd_account_number: '1234567890',
            bank_name: 'State Bank of India',
            branch: 'Mumbai Main',
            ifsc_code: 'SBIN0001234',
            principal_amount: 5000000,
            interest_rate: 6.5,
            start_date: new Date('2024-01-15'),
            maturity_date: new Date('2025-01-15'),
            maturity_amount: 5325000,
            status: 'ACTIVE'
        }
    });

    console.log('Created FD:', fd.fd_number);

    // Create Bill
    const bill = await prisma.bill.create({
        data: {
            project_id: project.id,
            bill_number: 'BILL2024001',
            amount: 2500000,
            bill_date: new Date('2024-02-01'),
            is_bill_done: false,
            remarks: 'First milestone payment'
        }
    });

    console.log('Created bill:', bill.bill_number);

    console.log('\n✅ Database seeded successfully!');
    console.log('\nTest Credentials:');
    console.log('Super Admin: admin@mpwd.gov.in / password123');
    console.log('Agency Admin: mumbai@mpwd.gov.in / password123');
    console.log('Agency User: user@mpwd.gov.in / password123');
}

main()
    .catch((e) => {
        console.error('Error seeding database:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
