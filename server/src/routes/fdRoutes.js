const express = require('express');
const { createFD, getFDs, getFDById, updateFD, deleteFD, bulkUploadFDs, downloadTemplate } = require('../controllers/fdController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('SUPER_ADMIN', 'AGENCY_ADMIN', 'AGENCY_USER'), createFD);
router.post('/bulk', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), upload.single('file'), bulkUploadFDs);
router.get('/template', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), downloadTemplate);
router.get('/', getFDs);
router.get('/:id', getFDById);
router.put('/:id', authorize('SUPER_ADMIN', 'AGENCY_ADMIN', 'AGENCY_USER'), updateFD);
router.delete('/:id', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), deleteFD);

module.exports = router;
