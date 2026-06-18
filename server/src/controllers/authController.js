const bcrypt = require('bcryptjs');
const { prisma } = require('../db');
const { generateToken } = require('../utils/jwt');
const { getAllowedAgencyIds } = require('../middleware/auth');

/**
 * Register new user
 */
async function register(req, res) {
    try {
        const { name, email, password, agency_id, role } = req.body;

        console.log('Register request body:', req.body);

        const isAdminRole = role === 'AGENCY_ADMIN';

        // Validate required fields
        if (!name || !email || !password || (!isAdminRole && !agency_id)) {
            const missing = isAdminRole
                ? 'Name, email, and password are required'
                : 'Name, email, password, and agency are required';
            return res.status(400).json({ error: missing });
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'User with this email already exists' });
        }

        // Verify agency exists (only required for non-admin roles)
        let agency = null;
        if (!isAdminRole) {
            const agencyIdInt = parseInt(agency_id, 10);
            if (Number.isNaN(agencyIdInt)) {
                return res.status(400).json({ error: 'Invalid agency' });
            }

            agency = await prisma.agency.findUnique({
                where: { id: agencyIdInt },
                include: { parent_agency: true }
            });

            if (!agency) {
                return res.status(400).json({ error: 'Invalid agency' });
            }
        }

        // Hash password
        const password_hash = await bcrypt.hash(password, 10);

        const userInclude = !isAdminRole
            ? { agency: { include: { parent_agency: true } } }
            : {};

        // Create user
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password_hash,
                agency_id: isAdminRole ? null : parseInt(agency_id, 10),
                role: role || 'AGENCY_USER',
                is_active: true
            },
            include: userInclude
        });

        // Determine if parent agency (admins have no agency context)
        const isParentAgency = isAdminRole ? false : !user.agency.parent_agency_id;

        // Get allowed agency IDs (admins may need a different resolution path)
        const allowedAgencyIds = isAdminRole
            ? []
            : await getAllowedAgencyIds(user.agency_id);

        // Generate token
        const token = generateToken({
            userId: user.id,
            email: user.email,
            agencyId: user.agency_id || null,
            role: user.role,
            isParentAgency,
            allowedAgencyIds
        });

        res.status(201).json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                agencyId: user.agency_id,
                agencyName: user.agency ? user.agency.name_english : null,
                isParentAgency,
                allowedAgencyIds
            }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
}

/**
 * Login user
 */
async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
            include: {
                agency: {
                    include: {
                        parent_agency: true
                    }
                }
            }
        });

        if (!user || !user.is_active) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Determine if parent agency
        const isParentAgency = !user.agency.parent_agency_id;

        // Get allowed agency IDs
        const allowedAgencyIds = await getAllowedAgencyIds(user.agency_id);

        // Generate token
        const token = generateToken({
            userId: user.id,
            email: user.email,
            agencyId: user.agency_id,
            role: user.role,
            isParentAgency,
            allowedAgencyIds
        });

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                agencyId: user.agency_id,
                agencyName: user.agency.name,
                isParentAgency,
                allowedAgencyIds
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
}

/**
 * Get current user info
 */
async function me(req, res) {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                agency_id: true,
                agency: {
                    select: {
                        id: true,
                        name_english: true,
                        name_marathi: true,
                        type: true
                    }
                }
            }
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Failed to get user info' });
    }
}

module.exports = { register, login, me };
