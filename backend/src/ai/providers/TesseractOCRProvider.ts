import Tesseract from 'tesseract.js';
import { IOCRProvider, DocumentData } from './MockOCRProvider';

export class TesseractOCRProvider implements IOCRProvider {
  async extractDocumentData(filePath: string): Promise<DocumentData> {
    console.log(`[Tesseract OCR] Extracting data from ${filePath}`);
    
    try {
      // Run Tesseract OCR on the provided image URL or file path
      const result = await Tesseract.recognize(
        filePath,
        'eng'
      );
      
      const text = result.data.text;
      console.log("[Tesseract OCR] Extracted Text:", text);

      // Return the raw extracted text along with some fallback data
      // so we can search the raw text for serial numbers in the service.
      return {
        purchaserName: "Extracted via Real OCR",
        rawText: text // We attach the raw text to be used in verification
      } as any;
    } catch (error) {
      console.error("[Tesseract OCR] Error:", error);
      return {
        purchaserName: "Error reading document",
        rawText: ""
      } as any;
    }
  }
}
