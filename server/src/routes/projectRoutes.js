const express = require('express');
const { createProject, getProjects, getProjectById, updateProject, deleteProject, attachAgency, removeAgency, bulkUploadProjects, downloadTemplate, getProjectByWorkId } = require('../controllers/projectController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('SUPER_ADMIN', 'AGENCY_ADMIN', 'AGENCY_USER'), createProject);
router.post('/bulk', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), upload.single('file'), bulkUploadProjects);
router.get('/template', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), downloadTemplate);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.get('/work-id/:workId', getProjectByWorkId);
router.put('/:id', authorize('SUPER_ADMIN', 'AGENCY_ADMIN', 'AGENCY_USER'), updateProject);
router.delete('/:id', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), deleteProject);
router.post('/:id/agencies', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), attachAgency);
router.delete('/:id/agencies/:agencyId', authorize('SUPER_ADMIN', 'AGENCY_ADMIN'), removeAgency);

module.exports = router;
