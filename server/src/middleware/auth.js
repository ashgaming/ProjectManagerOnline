const { verifyToken } = require('../utils/jwt');
const { prisma } = require('../db');

/**
 * Middleware to authenticate requests using JWT
 */
async function authenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'No token provided' });
        }

        const token = authHeader.substring(7);
        const decoded = verifyToken(token);

        if (!decoded) {
            return res.status(401).json({ error: 'Invalid or expired token' });
        }

        // Attach user info to request
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Authentication failed' });
    }
}

/**
 * Middleware to check if user has required role
 */
function authorize(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Insufficient permissions' });
        }

        next();
    };
}

/**
 * Get allowed agency IDs for the user based on hierarchy
 */
async function getAllowedAgencyIds(agencyId) {
    const agency = await prisma.agency.findUnique({
        where: { id: agencyId },
        include: {
            child_agencies: {
                include: {
                    child_agencies: {
                        include: {
                            child_agencies: {
                                include: {
                                    child_agencies: true
                                }
                            }
                        }
                    }
                }
            }
        }
    });

    if (!agency) return [agencyId];

    // Flatten the hierarchy
    const collectIds = (agency) => {
        let ids = [agency.id];
        if (agency.child_agencies) {
            agency.child_agencies.forEach(child => {
                ids = ids.concat(collectIds(child));
            });
        }
        return ids;
    };

    return collectIds(agency);
}

module.exports = { authenticate, authorize, getAllowedAgencyIds };
