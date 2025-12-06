const express = require('express');
const { createScheme, getSchemes, getSchemeById, updateScheme, deleteScheme } = require('../controllers/schemeController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), createScheme);
router.get('/', getSchemes);
router.get('/:id', getSchemeById);
router.put('/:id', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), updateScheme);
router.delete('/:id', authorize('SUPER_ADMIN'), deleteScheme);

module.exports = router;
