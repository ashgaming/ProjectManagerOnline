const { prisma } = require('../db');
const xlsx = require('xlsx');

/**
 * Create FD
 */
async function createFD(req, res) {
    try {
        const { project_id, fd_number, fd_account_number, bank_name, branch, ifsc_code, principal_amount, interest_rate, start_date, maturity_date, maturity_amount, status, remarks } = req.body;

        if (!project_id || !fd_number || !principal_amount) {
            return res.status(400).json({ error: 'Project ID, FD number, and principal amount are required' });
        }

        const fd = await prisma.fD.create({
            data: {
                project_id,
                fd_number,
                fd_account_number,
                bank_name,
                branch,
                ifsc_code,
                principal_amount,
                interest_rate,
                start_date: start_date ? new Date(start_date) : null,
                maturity_date: maturity_date ? new Date(maturity_date) : null,
                maturity_amount,
                status,
                remarks
            },
            include: {
                project: {
                    include: {
                        scheme: true
                    }
                }
            }
        });

        res.status(201).json(fd);
    } catch (error) {
        console.error('Create FD error:', error);
        res.status(500).json({ error: 'Failed to create FD' });
    }
}

/**
 * Get all FDs (filtered by allowed agencies)
 */
async function getFDs(req, res) {
    try {
        const { allowedAgencyIds } = req.user;
        const { project_id } = req.query;

        const where = {
            project: {
                agencies: {
                    some: {
                        agency_id: { in: allowedAgencyIds }
                    }
                }
            }
        };

        if (project_id) {
            where.project_id = parseInt(project_id);
        }

        const fds = await prisma.fD.findMany({
            where,
            include: {
                project: {
                    include: {
                        scheme: true
                    }
                }
            },
            orderBy: { created_at: 'desc' }
        });

        res.json(fds);
    } catch (error) {
        console.error('Get FDs error:', error);
        res.status(500).json({ error: 'Failed to get FDs' });
    }
}

/**
 * Get FD by ID
 */
async function getFDById(req, res) {
    try {
        const { id } = req.params;
        const { allowedAgencyIds } = req.user;

        const fd = await prisma.fD.findFirst({
            where: {
                id: parseInt(id),
                project: {
                    agencies: {
                        some: {
                            agency_id: { in: allowedAgencyIds }
                        }
                    }
                }
            },
            include: {
                project: {
                    include: {
                        scheme: true
                    }
                }
            }
        });

        if (!fd) {
            return res.status(404).json({ error: 'FD not found' });
        }

        res.json(fd);
    } catch (error) {
        console.error('Get FD error:', error);
        res.status(500).json({ error: 'Failed to get FD' });
    }
}

/**
 * Update FD
 */
async function updateFD(req, res) {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        // Convert date strings to Date objects if present
        if (updateData.start_date) {
            updateData.start_date = new Date(updateData.start_date);
        }
        if (updateData.maturity_date) {
            updateData.maturity_date = new Date(updateData.maturity_date);
        }

        const fd = await prisma.fD.update({
            where: { id: parseInt(id) },
            data: updateData,
            include: {
                project: true
            }
        });

        res.json(fd);
    } catch (error) {
        console.error('Update FD error:', error);
        res.status(500).json({ error: 'Failed to update FD' });
    }
}

/**
 * Bulk upload FDs from Excel
 */
async function bulkUploadFDs(req, res) {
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
                // Expected columns: Project Work ID, FD Number, Bank Name, Branch, Principal Amount, Interest Rate, Start Date, Maturity Date, Maturity Amount
                const work_id = row['Project Work ID'] || row['work_id'];
                if (!work_id) throw new Error('Project Work ID is required');

                const fd_number = row['FD Number'] || row['fd_number'];
                if (!fd_number) throw new Error('FD Number is required');

                // Find project
                const project = await prisma.project.findUnique({ where: { work_id: String(work_id) } });
                if (!project) throw new Error(`Project with Work ID ${work_id} not found`);

                // Create FD
                await prisma.fD.create({
                    data: {
                        project_id: project.id,
                        fd_number: String(fd_number),
                        bank_name: row['Bank Name'] || row['bank_name'],
                        branch: row['Branch'] || row['branch'],
                        principal_amount: String(row['Principal Amount'] || row['principal_amount'] || '0'),
                        interest_rate: row['Interest Rate'] || row['interest_rate'] ? String(row['Interest Rate'] || row['interest_rate']) : undefined,
                        start_date: row['Start Date'] ? new Date(row['Start Date']) : undefined,
                        maturity_date: row['Maturity Date'] ? new Date(row['Maturity Date']) : undefined,
                        maturity_amount: row['Maturity Amount'] || row['maturity_amount'] ? String(row['Maturity Amount'] || row['maturity_amount']) : undefined,
                        status: 'ACTIVE'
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
        const headers = ['Project Work ID', 'FD Number', 'Bank Name', 'Branch', 'Principal Amount', 'Interest Rate', 'Start Date', 'Maturity Date', 'Maturity Amount'];
        const ws = xlsx.utils.aoa_to_sheet([headers]);

        // Add sample data
        xlsx.utils.sheet_add_aoa(ws, [['WORK-001', 'FD-001', 'SBI', 'Mumbai', '100000', '6.5', '2024-01-01', '2025-01-01', '106500']], { origin: -1 });

        xlsx.utils.book_append_sheet(wb, ws, 'FDs');

        const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

        res.setHeader('Content-Disposition', 'attachment; filename="FD_Upload_Template.xlsx"');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (error) {
        console.error('Download template error:', error);
        res.status(500).json({ error: 'Failed to generate template' });
    }
}

/**
 * Delete FD
 */
async function deleteFD(req, res) {
    try {
        const { id } = req.params;

        await prisma.fD.delete({
            where: { id: parseInt(id) }
        });

        res.json({ message: 'FD deleted successfully' });
    } catch (error) {
        console.error('Delete FD error:', error);
        res.status(500).json({ error: 'Failed to delete FD' });
    }
}

module.exports = {
    createFD,
    getFDs,
    getFDById,
    updateFD,
    deleteFD,
    bulkUploadFDs,
    downloadTemplate
};
