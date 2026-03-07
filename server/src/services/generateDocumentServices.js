const { prisma } = require('../db');

const puppeteer = require('puppeteer');
const ejs = require('ejs');
const fs = require('fs').promises;
const fsExtra = require('fs-extra');
const path = require('path');
const TestingList = require('../data/testingRecords');

async function generateSubDivisionLetter(id) {

}

async function generateDivisionLetter(data) {

}

async function generateTestingLetter(id) {
    try {

        // 1️⃣ Fetch data from PostgreSQL using Prisma
        const project = await prisma.project.findUnique({
            where: { id: parseInt(id) }
        });

        if (!project) {
            return { error: 'Project not found' };
        }

        // 2️⃣ Render HTML with data
        const html = await ejs.renderFile(
            path.join(__dirname, '../templates/Testing_Letter_Temp_files', 'sheet001.htm'),
            { project }
        );



        // 3️⃣ Launch Puppeteer
        const browser = await puppeteer.launch({
            headless: "new",
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();
        const filePaths = path.join(__dirname, '../templates/Testing_Letter_Temp_files/sheet001.htm');

        await page.goto(`file://${filePaths}`, {
            waitUntil: 'networkidle0'
        });

        // 4️⃣ Generate PDF buffer
        const pdfBuffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            displayHeaderFooter: false,   // VERY IMPORTANT
            margin: {
                top: '20mm',
                bottom: '20mm',
                left: '20mm',
                right: '20mm'
            }
        });

        await browser.close();

        // // 4️⃣ Ensure folder exists
        // const uploadDir = path.join(__dirname, 'output', 'pdfs');
        // await fsExtra.ensureDir(uploadDir);

        // // 5️⃣ Create unique filename
        // const fileName = `testing-letter-${id}-${Date.now()}.pdf`;
        // const filePath = path.join(uploadDir, fileName);

        // // 6️⃣ Save file
        // await fsExtra.writeFile(filePath, pdfBuffer);

        // 5️⃣ Send PDF as response (no temp file)
        // return {
        //     'Content-Type': 'application/pdf',
        //     'Content-Disposition': `attachment; filename=testing-letter-${id}.pdf`,
        //     'Content-Length': pdfBuffer.length
        // };

        return pdfBuffer;

        // res.send(pdfBuffer);

    } catch (error) {

        return { error: 'Something went wrong' };
    }
}

async function generateKNLetter(data) {

}

async function generateFDRLetter(data) {

}

async function generateLetterService({ id, service }) {
    try {

        switch (service.toUpperCase()) {
            case 'SUB_DIVISION':
                return generateSubDivisionLetter(id);
            case 'DIVISION':
                return generateDivisionLetter(id);
            case 'TESTING LETTER':
                return generateTestingLetter(id);
            case 'KN':
                return generateKNLetter(id);
            case 'FDR':
                return generateFDRLetter(id);
            default:
                throw new Error('Invalid service type');
        }

    } catch (error) {
        throw error;
    }

}



module.exports = {
    generateLetterService
}