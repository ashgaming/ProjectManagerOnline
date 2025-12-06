const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function createUser() {
    try {
        // User details - MODIFY THESE
        const userData = {
            name: 'Test User',
            email: 'test@example.com',
            password: 'test123',
            agency_id: 1, // Change this to the agency ID you want
            role: 'AGENCY_USER' // SUPER_ADMIN, AGENCY_ADMIN, AGENCY_USER, or VIEWER
        };

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email: userData.email }
        });

        if (existingUser) {
            console.log('❌ User with this email already exists!');
            return;
        }

        // Hash password
        const password_hash = await bcrypt.hash(userData.password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                name: userData.name,
                email: userData.email,
                password_hash,
                agency_id: userData.agency_id,
                role: userData.role,
                is_active: true
            },
            include: {
                agency: true
            }
        });

        console.log('✅ User created successfully!');
        console.log('\n📧 Login Credentials:');
        console.log(`Email: ${user.email}`);
        console.log(`Password: ${userData.password}`);
        console.log(`\n👤 User Details:`);
        console.log(`Name: ${user.name}`);
        console.log(`Role: ${user.role}`);
        console.log(`Agency: ${user.agency.name_english}`);
        console.log(`\n🔗 Login at: http://localhost:5173`);

    } catch (error) {
        console.error('❌ Error creating user:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

createUser();
