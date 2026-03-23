import puppeteer from 'puppeteer';
import pptxgen from 'pptxgenjs';
import { uploadBufferToCloudinary } from './storage.service';
import prisma from '../config/database';

export const exportToPDF = async (presentationId: string, isFreePlan: boolean, frontendUrl: string): Promise<string> => {
  const browser = await puppeteer.launch({ headless: 'new' as any, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  // Note: Your frontend must support this view
  await page.goto(`${frontendUrl}/view/${presentationId}?export=pdf`, { waitUntil: 'networkidle0' });
  
  await new Promise(r => setTimeout(r, 2000));
  
  const pdfBuffer = await page.pdf({
    format: 'A4',
    landscape: true,
    printBackground: true,
  });
  
  await browser.close();
  
  return await uploadBufferToCloudinary(Buffer.from(pdfBuffer), 'genzppt/exports/pdf');
};

export const exportToPPTX = async (presentationId: string): Promise<string> => {
  const presentation = await prisma.presentation.findUnique({
    where: { id: presentationId },
    include: { slides: { orderBy: { order: 'asc' } } }
  });

  if (!presentation) throw new Error('Presentation not found');

  const pres = new pptxgen();
  pres.company = "GenZ PPT";
  pres.title = presentation.title;

  for (const slide of presentation.slides) {
    const pptxSlide = pres.addSlide();
    
    pptxSlide.addText(slide.title, { 
      x: 0.5, y: 0.5, w: '90%', h: 1, 
      fontSize: 24, bold: true, color: '363636'
    });

    const contentText = slide.content.join('\n');
    pptxSlide.addText(contentText, { 
      x: 0.5, y: 1.5, w: '90%', h: 4, 
      fontSize: 18, color: '666666', bullet: true 
    });

    if (slide.speakerNotes) {
      pptxSlide.addNotes(slide.speakerNotes);
    }
  }

  const buffer = await pres.write({ outputType: 'nodebuffer' }) as Buffer;
  
  return await uploadBufferToCloudinary(buffer, 'genzppt/exports/pptx');
};

export const exportToPNGs = async (presentationId: string, isFreePlan: boolean, frontendUrl: string): Promise<Buffer> => {
  // Skeleton implementation for exporting PPT as bunch of images then zipped
  throw new Error("Not implemented fully because of missing archiver package logic.");
}
