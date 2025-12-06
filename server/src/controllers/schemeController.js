const { prisma } = require('../db');

/**
 * Create scheme
 */
async function createScheme(req, res) {
    try {
        const { name, code, description, amount, date, status } = req.body;

        if (!name || !code) {
            return res.status(400).json({ error: 'Name and code are required' });
        }

        // Prisma DateTime fields expect either a JS Date object or a full ISO-8601 string.
        // Our frontend sends `YYYY-MM-DD` from <input type="date">, so convert it here.
        let parsedDate = null;
        if (date) {
            // Construct a Date at midnight local time. If invalid, return 400.
            const d = new Date(date);
            if (Number.isNaN(d.getTime())) {
                return res.status(400).json({ error: 'Invalid date format. Expected YYYY-MM-DD.' });
            }
            parsedDate = d;
        }

        const scheme = await prisma.scheme.create({
            data: {
                name,
                code,
                description,
                amount,
                status,
                date: parsedDate
            }
        });

        res.status(201).json(scheme);
    } catch (error) {
        console.error('Create scheme error:', error);
        res.status(500).json({ error: 'Failed to create scheme' });
    }
}

/**
 * Get all schemes
 */
async function getSchemes(req, res) {
    try {
        const schemes = await prisma.scheme.findMany({
            include: {
                _count: {
                    select: { projects: true }
                }
            },
            orderBy: { created_at: 'desc' }
        });

        res.json(schemes);
    } catch (error) {
        console.error('Get schemes error:', error);
        res.status(500).json({ error: 'Failed to get schemes' });
    }
}

/**
 * Get scheme by ID
 */
async function getSchemeById(req, res) {
    try {
        const { id } = req.params;

        const scheme = await prisma.scheme.findUnique({
            where: { id: parseInt(id) },
            include: {
                projects: {
                    include: {
                        agencies: {
                            include: {
                                agency: true
                            }
                        }
                    }
                }
            }
        });

        if (!scheme) {
            return res.status(404).json({ error: 'Scheme not found' });
        }

        res.json(scheme);
    } catch (error) {
        console.error('Get scheme error:', error);
        res.status(500).json({ error: 'Failed to get scheme' });
    }
}

/**
 * Update scheme
 */
async function updateScheme(req, res) {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        // Normalize date field if present
        if (Object.prototype.hasOwnProperty.call(updateData, 'date')) {
            if (!updateData.date) {
                updateData.date = null;
            } else {
                const d = new Date(updateData.date);
                if (Number.isNaN(d.getTime())) {
                    return res.status(400).json({ error: 'Invalid date format. Expected YYYY-MM-DD.' });
                }
                updateData.date = d;
            }
        }

        const scheme = await prisma.scheme.update({
            where: { id: parseInt(id) },
            data: updateData
        });

        res.json(scheme);
    } catch (error) {
        console.error('Update scheme error:', error);
        res.status(500).json({ error: 'Failed to update scheme' });
    }
}

/**
 * Delete scheme
 */
async function deleteScheme(req, res) {
    try {
        const { id } = req.params;

        await prisma.scheme.delete({
            where: { id: parseInt(id) }
        });

        res.json({ message: 'Scheme deleted successfully' });
    } catch (error) {
        console.error('Delete scheme error:', error);
        res.status(500).json({ error: 'Failed to delete scheme' });
    }
}

module.exports = {
    createScheme,
    getSchemes,
    getSchemeById,
    updateScheme,
    deleteScheme
};
