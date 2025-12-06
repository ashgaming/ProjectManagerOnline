const express = require('express');
const { createAgency, getAgencies, getAgencyById, getAgencyTree, updateAgency } = require('../controllers/agencyController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

router.post('/', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), createAgency);
router.get('/', getAgencies);
router.get('/tree', getAgencyTree);
router.get('/:id', getAgencyById);
router.put('/:id', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), updateAgency);

module.exports = router;
