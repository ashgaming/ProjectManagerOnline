const express = require('express');
const { generateLetter } = require('../controllers/generateDocumentController');
const { authenticate, authorize } = require('../middleware/auth');
const { body } = require('express-validator');
const router = express.Router();

router.use(authenticate);

router.post('/generate-Letter', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'),
    [body('id').notEmpty(), body('service').notEmpty()], generateLetter);

// router.get('/:id', authorize('SUPER_ADMIN'), deleteScheme);

module.exports = router;
