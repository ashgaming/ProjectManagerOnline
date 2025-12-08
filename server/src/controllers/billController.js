const { prisma } = require('../db');
const xlsx = require('xlsx');

/**
 * Create bill
 */
async function createBill(req, res) {
    try {
        const { project_id, bill_number, amount, bill_date, is_bill_done, remarks, HO_number, CashBook_number, Page_Number } = req.body;

        if (!project_id || !bill_number || !amount) {
            return res.status(400).json({ error: 'Project ID, bill number, and amount are required' });
        }

        const bill = await prisma.bill.create({
            data: {
                project_id,
                bill_number,
                amount,
                bill_date: bill_date ? new Date(bill_date) : null,
                is_bill_done,
                remarks,
                HO_number,
                CashBook_number,
                Page_Number
            },
            include: {
                project: {
                    include: {
                        scheme: true
                    }
                }
            }
        });

        res.status(201).json(bill);
    } catch (error) {
        console.error('Create bill error:', error);
        res.status(500).json({ error: 'Failed to create bill' });
    }
}

/**
 * Get all bills (filtered by allowed agencies)
 */
async function getBills(req, res) {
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

        const bills = await prisma.bill.findMany({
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

        res.json(bills);
    } catch (error) {
        console.error('Get bills error:', error);
        res.status(500).json({ error: 'Failed to get bills' });
    }
}

/**
 * Get bill by ID
 */
async function getBillById(req, res) {
    try {
        const { id } = req.params;
        const { allowedAgencyIds } = req.user;

        const bill = await prisma.bill.findFirst({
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

        if (!bill) {
            return res.status(404).json({ error: 'Bill not found' });
        }

        res.json(bill);
    } catch (error) {
        console.error('Get bill error:', error);
        res.status(500).json({ error: 'Failed to get bill' });
    }
}

/**
 * Update bill
 */
async function updateBill(req, res) {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };

        // Convert date string to Date object if present
        if (updateData.bill_date) {
            updateData.bill_date = new Date(updateData.bill_date);
        }

        const bill = await prisma.bill.update({
            where: { id: parseInt(id) },
            data: updateData,
            include: {
                project: true
            }
        });

        res.json(bill);
    } catch (error) {
        console.error('Update bill error:', error);
        res.status(500).json({ error: 'Failed to update bill' });
    }
}

/**
 * Bulk upload Bills from Excel
 */
async function bulkUploadBills(req, res) {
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
                // Expected columns: Project Work ID, Bill Number, Amount, Bill Date, Remarks
                const work_id = row['Project Work ID'] || row['work_id'];
                if (!work_id) throw new Error('Project Work ID is required');

                const bill_number = row['Bill Number'] || row['bill_number'];
                if (!bill_number) throw new Error('Bill Number is required');

                // Find project
                const project = await prisma.project.findUnique({ where: { work_id: String(work_id) } });
                if (!project) throw new Error(`Project with Work ID ${work_id} not found`);

                // Create Bill
                await prisma.bill.create({
                    data: {
                        project_id: project.id,
                        bill_number: String(bill_number),
                        amount: String(row['Amount'] || row['amount'] || '0'),
                        bill_date: row['Bill Date'] ? new Date(row['Bill Date']) : undefined,
                        remarks: row['Remarks'] || row['remarks'],
                        is_bill_done: false,
                        HO_number: row['HO Number'] || row['HO_number'],
                        CashBook_number: row['CashBook Number'] || row['CashBook_number'],
                        Page_Number: row['Page Number'] || row['Page_Number']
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
        const headers = ['Project Work ID', 'Bill Number', 'Amount', 'Bill Date', 'Remarks', 'HO Number', 'CashBook Number', 'Page Number'];
        const ws = xlsx.utils.aoa_to_sheet([headers]);

        // Add sample data
        xlsx.utils.sheet_add_aoa(ws, [['WORK-001', 'BILL-001', '50000', '2024-03-01', 'First RA Bill', 'HO-001', 'CB-001', 'Page-1']], { origin: -1 });

        xlsx.utils.book_append_sheet(wb, ws, 'Bills');

        const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

        res.setHeader('Content-Disposition', 'attachment; filename="Bill_Upload_Template.xlsx"');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (error) {
        console.error('Download template error:', error);
        res.status(500).json({ error: 'Failed to generate template' });
    }
}

/**
 * Delete Bill
 */
async function deleteBill(req, res) {
    try {
        const { id } = req.params;

        await prisma.bill.delete({
            where: { id: parseInt(id) }
        });

        res.json({ message: 'Bill deleted successfully' });
    } catch (error) {
        console.error('Delete Bill error:', error);
        res.status(500).json({ error: 'Failed to delete Bill' });
    }
}

module.exports = {
    createBill,
    getBills,
    getBillById,
    updateBill,
    deleteBill,
    bulkUploadBills,
    downloadTemplate
};
