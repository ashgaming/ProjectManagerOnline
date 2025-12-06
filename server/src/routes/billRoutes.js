const express = require('express');
const { createBill, getBills, getBillById, updateBill, deleteBill, bulkUploadBills, downloadTemplate } = require('../controllers/billController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('SUPER_ADMIN', 'AGENCY_ADMIN', 'AGENCY_USER'), createBill);
router.post('/bulk', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), upload.single('file'), bulkUploadBills);
router.get('/template', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), downloadTemplate);
router.get('/', getBills);
router.get('/:id', getBillById);
router.put('/:id', authorize('SUPER_ADMIN', 'AGENCY_ADMIN', 'AGENCY_USER'), updateBill);
router.delete('/:id', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), deleteBill);

module.exports = router;
