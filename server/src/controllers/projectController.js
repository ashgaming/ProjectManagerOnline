const { prisma } = require('../db');
const xlsx = require('xlsx');

/**
 * Create project
 */
async function createProject(req, res) {
    try {
        const { scheme_id, agency_id, name_english, name_marathi, work_id, tender_number, estimated_cost, status, start_date, end_date, agency_ids } = req.body;



        console.log('hit')
        if (!name_english) {
            return res.status(400).json({ error: 'Project name is required' });
        }

        // If agency_ids provided, use them; otherwise attach current user's agency
        const agenciesToAttach = agency_ids && agency_ids.length > 0
            ? agency_ids.map(agencyId => ({
                agency_id: agencyId,
                role: 'ASSIGNED'
            }))
            : [{
                agency_id: req.user.agencyId,
                role: 'OWNER'
            }];

        const project = await prisma.project.create({
            data: {
                scheme_id,
                agency_id: parseInt(agency_id)   || req.user.agencyId,
                name_english,
                name_marathi,
                work_id,
                tender_number,
                estimated_cost,
                status,
                start_date: start_date ? new Date(start_date) : null,
                end_date: end_date ? new Date(end_date) : null,
                agencies: {
                    create: agenciesToAttach
                }
            },
            include: {
                scheme: true,
                agency: true,
                agencies: {
                    include: { agency: true }
                }
            }
        });

        res.status(201).json(project);
    } catch (error) {
        console.error('Create project error:', error);
        res.status(500).json({ error: 'Failed to create project' });
    }
}

/**
 * Get all projects (filtered by allowed agencies)
 */
async function getProjects(req, res) {
    try {
        const { allowedAgencyIds } = req.user;

        const projects = await prisma.project.findMany({
            where: {
                agencies: {
                    some: {
                        agency_id: { in: allowedAgencyIds }
                    }
                }
            },
            include: {
                scheme: true,
                agency: true,
                agencies: {
                    include: { agency: true }
                },
                _count: {
                    select: { fds: true, bills: true }
                }
            },
            orderBy: { created_at: 'desc' }
        });

        res.json(projects);
    } catch (error) {
        console.error('Get projects error:', error);
        res.status(500).json({ error: 'Failed to get projects' });
    }
}

/**
 * Get project by ID
 */
async function getProjectById(req, res) {
    try {
        const { id } = req.params;
        const { allowedAgencyIds } = req.user;

        const project = await prisma.project.findFirst({
            where: {
                id: parseInt(id),
                agencies: {
                    some: {
                        agency_id: { in: allowedAgencyIds }
                    }
                }
            },
            include: {
                scheme: true,
                agency: true,
                agencies: {
                    include: { agency: true }
                },
                fds: true,
                bills: true
            }
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        res.json(project);
    } catch (error) {
        console.error('Get project error:', error);
        res.status(500).json({ error: 'Failed to get project' });
    }
}

/**
 * Update project
 */
async function updateProject(req, res) {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        // Convert date strings to Date objects if present
        if (updateData.start_date) {
            updateData.start_date = new Date(updateData.start_date);
        }
        if (updateData.end_date) {
            updateData.end_date = new Date(updateData.end_date);
        }

        // Parse agency_id as integer if present
        if (updateData.agency_id) {
            updateData.agency_id = parseInt(updateData.agency_id);
        }

        const project = await prisma.project.update({
            where: { id: parseInt(id) },
            data: updateData,
            include: {
                scheme: true,
                agency: true,
                agencies: {
                    include: { agency: true }
                }
            }
        });

        res.json(project);
    } catch (error) {
        console.error('Update project error:', error);
        res.status(500).json({ error: 'Failed to update project' });
    }
}

/**
 * Attach agency to project
 */
async function attachAgency(req, res) {
    try {
        const { id } = req.params;
        const { agency_id, role } = req.body;

        const projectAgency = await prisma.projectAgency.create({
            data: {
                project_id: parseInt(id),
                agency_id,
                role
            },
            include: {
                agency: true
            }
        });

        res.status(201).json(projectAgency);
    } catch (error) {
        console.error('Attach agency error:', error);
        res.status(500).json({ error: 'Failed to attach agency' });
    }
}

/**
 * Remove agency from project
 */
async function removeAgency(req, res) {
    try {
        const { id, agencyId } = req.params;

        await prisma.projectAgency.deleteMany({
            where: {
                project_id: parseInt(id),
                agency_id: parseInt(agencyId)
            }
        });

        res.json({ message: 'Agency removed successfully' });
    } catch (error) {
        console.error('Remove agency error:', error);
        res.status(500).json({ error: 'Failed to remove agency' });
    }
}

/**
 * Bulk upload projects from Excel
 */
async function bulkUploadProjects(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data = xlsx.utils.sheet_to_json(sheet);

        const results = {
            success: 0,
            failed: 0,
            errors: []
        };

        for (const [index, row] of data.entries()) {
            try {
                // Expected columns: Name English, Name Marathi, Work ID, Tender Number, Estimated Cost, Scheme Code, Status
                const name_english = row['Name English'] || row['name_english'];
                if (!name_english) throw new Error('Project name is required');

                // Find scheme if code provided
                let scheme_id = null;
                const scheme_code = row['Scheme Code'] || row['scheme_code'];
                if (scheme_code) {
                    const scheme = await prisma.scheme.findUnique({ where: { code: String(scheme_code) } });
                    if (scheme) scheme_id = scheme.id;
                }

                // Create project
                const project = await prisma.project.create({
                    data: {
                        name_english,
                        name_marathi: row['Name Marathi'] || row['name_marathi'],
                        work_id: row['Work ID'] || row['work_id'] ? String(row['Work ID'] || row['work_id']) : undefined,
                        tender_number: row['Tender Number'] || row['tender_number'] ? String(row['Tender Number'] || row['tender_number']) : undefined,
                        estimated_cost: row['Estimated Cost'] || row['estimated_cost'] ? String(row['Estimated Cost'] || row['estimated_cost']) : undefined,
                        status: row['Status'] || row['status'] || 'PENDING',
                        scheme_id,
                        // Attach to current user's agency
                        agencies: {
                            create: {
                                agency_id: req.user.agencyId,
                                role: 'OWNER'
                            }
                        }
                    }
                });
                results.success++;
            } catch (error) {
                results.failed++;
                results.errors.push(`Row ${index + 2}: ${error.message}`);
            }
        }

        res.json({
            message: `Processed ${data.length} rows`,
            results
        });

    } catch (error) {
        console.error('Bulk upload error:', error);
        res.status(500).json({ error: 'Failed to process file' });
    }
}

/**
 * Download bulk upload template
 */
async function downloadTemplate(req, res) {
    try {
        const wb = xlsx.utils.book_new();
        const headers = ['Name English', 'Name Marathi', 'Work ID', 'Tender Number', 'Estimated Cost', 'Scheme Code', 'Status'];
        const ws = xlsx.utils.aoa_to_sheet([headers]);

        // Add some sample data/instructions
        xlsx.utils.sheet_add_aoa(ws, [['Sample Project', 'नमुना प्रकल्प', 'WORK-001', 'TN-001', '5000000', 'SCH-001', 'PENDING']], { origin: -1 });

        xlsx.utils.book_append_sheet(wb, ws, 'Projects');

        const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

        res.setHeader('Content-Disposition', 'attachment; filename="Project_Upload_Template.xlsx"');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (error) {
        console.error('Download template error:', error);
        res.status(500).json({ error: 'Failed to generate template' });
    }

}

/**
 * Get project by Work ID
 */
async function getProjectByWorkId(req, res) {
    try {
        const { workId } = req.params;
        const { allowedAgencyIds } = req.user;

        const project = await prisma.project.findFirst({
            where: {
                work_id: workId,
                agencies: {
                    some: {
                        agency_id: { in: allowedAgencyIds }
                    }
                }
            },
            include: {
                scheme: true,
                agency: true,
                agencies: {
                    include: { agency: true }
                }
            }
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        res.json(project);
    } catch (error) {
        console.error('Get project by work ID error:', error);
        res.status(500).json({ error: 'Failed to get project' });
    }
}

/**
 * Delete project
 */
async function deleteProject(req, res) {
    try {
        const { id } = req.params;

        // Check if project exists and has related records
        const project = await prisma.project.findUnique({
            where: { id: parseInt(id) },
            include: {
                _count: {
                    select: { fds: true, bills: true }
                }
            }
        });

        if (!project) {
            return res.status(404).json({ error: 'Project not found' });
        }

        if (project._count.fds > 0 || project._count.bills > 0) {
            return res.status(400).json({ error: 'Cannot delete project with existing FDs or Bills' });
        }

        // Delete related project_agencies first (cascade might handle this but safer to be explicit or rely on schema)
        // Schema usually handles cascade delete if configured, but let's try direct delete
        await prisma.project.delete({
            where: { id: parseInt(id) }
        });

        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        console.error('Delete project error:', error);
        res.status(500).json({ error: 'Failed to delete project' });
    }
}

module.exports = {
    // Controller functions
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    attachAgency,
    removeAgency,
    bulkUploadProjects,
    downloadTemplate,
    getProjectByWorkId
};
