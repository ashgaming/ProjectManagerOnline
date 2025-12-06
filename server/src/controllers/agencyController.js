const { prisma } = require('../db');

/**
 * Create a new agency
 */
async function createAgency(req, res) {
    try {
        const {
            name_english, name_marathi, short_code, type, parent_agency_id,
            address_english, address_marathi, city, state, pincode,
            contact_person, phone, email,
            license_type, registration_number, gst_number, pan_number,
            bank_name, bank_account_number, bank_ifsc
        } = req.body;

        if (!name_english || !type) {
            return res.status(400).json({ error: 'Name (English) and type are required' });
        }

        const agency = await prisma.agency.create({
            data: {
                name_english,
                name_marathi,
                short_code,
                type,
                parent_agency_id,
                address_english,
                address_marathi,
                city,
                state,
                pincode,
                contact_person,
                phone,
                email,
                license_type,
                registration_number,
                gst_number,
                pan_number,
                bank_name,
                bank_account_number,
                bank_ifsc
            }
        });

        res.status(201).json(agency);
    } catch (error) {
        console.error('Create agency error:', error);
        res.status(500).json({ error: 'Failed to create agency' });
    }
}

/**
 * Get all agencies (filtered by user's allowed agencies)
 */
async function getAgencies(req, res) {
    try {
        const { allowedAgencyIds } = req.user;

        const agencies = await prisma.agency.findMany({
            where: {
                id: { in: allowedAgencyIds },
                is_active: true
            },
            include: {
                parent_agency: {
                    select: { id: true, name_english: true, name_marathi: true }
                }
            },
            orderBy: { name_english: 'asc' }
        });

        res.json(agencies);
    } catch (error) {
        console.error('Get agencies error:', error);
        res.status(500).json({ error: 'Failed to get agencies' });
    }
}

/**
 * Get agency by ID
 */
async function getAgencyById(req, res) {
    try {
        const { id } = req.params;
        const { allowedAgencyIds } = req.user;

        const agency = await prisma.agency.findFirst({
            where: {
                id: parseInt(id),
                id: { in: allowedAgencyIds }
            },
            include: {
                parent_agency: true,
                child_agencies: true
            }
        });

        if (!agency) {
            return res.status(404).json({ error: 'Agency not found' });
        }

        res.json(agency);
    } catch (error) {
        console.error('Get agency error:', error);
        res.status(500).json({ error: 'Failed to get agency' });
    }
}

/**
 * Get agency tree (hierarchical structure)
 */
async function getAgencyTree(req, res) {
    try {
        const { allowedAgencyIds } = req.user;

        // Get all allowed agencies
        const agencies = await prisma.agency.findMany({
            where: {
                id: { in: allowedAgencyIds },
                is_active: true
            },
            include: {
                parent_agency: true
            }
        });

        // Build tree structure
        const buildTree = (parentId = null) => {
            return agencies
                .filter(a => a.parent_agency_id === parentId)
                .map(agency => ({
                    ...agency,
                    children: buildTree(agency.id)
                }));
        };

        const tree = buildTree(null);
        res.json(tree);
    } catch (error) {
        console.error('Get agency tree error:', error);
        res.status(500).json({ error: 'Failed to get agency tree' });
    }
}

/**
 * Update agency
 */
async function updateAgency(req, res) {
    try {
        const { id } = req.params;
        const { allowedAgencyIds } = req.user;
        const updateData = req.body;

        // Check if agency is in allowed list
        if (!allowedAgencyIds.includes(parseInt(id))) {
            return res.status(403).json({ error: 'Not authorized to update this agency' });
        }

        const agency = await prisma.agency.update({
            where: { id: parseInt(id) },
            data: updateData
        });

        res.json(agency);
    } catch (error) {
        console.error('Update agency error:', error);
        res.status(500).json({ error: 'Failed to update agency' });
    }
}

module.exports = {
    createAgency,
    getAgencies,
    getAgencyById,
    getAgencyTree,
    updateAgency
};
