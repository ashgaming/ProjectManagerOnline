const { generateLetterService } = require('../services/generateDocumentServices');

async function generateLetter(req, res) {
  try {
    const { id, service } = req.body;

    const letter = await generateLetterService({ id, service });

    if (!letter) {
      return res.status(404).json({ error: 'Letter not found' });
    }


    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${service.toLowerCase()}-letter-${id}.pdf"`,
      'Content-Length': letter.length
    });
    res.send(letter);
  } catch (error) {
    console.error('Generate letter error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate letter' });
  }
}

const puppeteer = require('puppeteer');
const ejs = require('ejs');
const path = require('path');
const fs = require('fs');

const generateHastantaranPDF = async (req, res) => {
  try {
    const { fedrationId } = req.params;

    // Fetch data from Prisma
    const fedration = await prisma.fedration.findUnique({
      where: { id: parseInt(fedrationId) },
      include: { project: true }
    });

    console.log(fedration);

    if (!fedration) {
      return res.status(404).json({ error: 'Fedration not found' });
    }

    // Launch browser
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();

    // Render EJS template
    const templatePath = path.join(__dirname, '../templates', 'hastantarant.ejs');
    const html = await ejs.renderFile(templatePath, {
      fedration: fedration,
      project: fedration.project
    });

    // Generate PDF
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
    });

    console.log(Buffer.isBuffer(pdfBuffer));  // should be true
    console.log(pdfBuffer.length);            // should be > 1000 normally

    await browser.close();

    // Send PDF
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="fedration-${fedrationId}.pdf"`,
      'Content-Length': pdfBuffer.length
    });


    res.send(pdfBuffer);

  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'PDF generation failed' });
  }
};

module.exports = {};


module.exports = {
  generateLetter,
  generateHastantaranPDF
}