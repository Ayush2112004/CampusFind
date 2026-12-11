export interface DocumentData {
  purchaserName?: string;
  seller?: string;
  purchaseDate?: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  imei?: string;
  price?: string;
}

export interface IOCRProvider {
  extractDocumentData(filePath: string): Promise<DocumentData>;
}

export class MockOCRProvider implements IOCRProvider {
  async extractDocumentData(filePath: string): Promise<DocumentData> {
    console.log(`[Mock OCR] Extracting data from ${filePath}`);
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Return dummy data matching the seed script's expectation
    return {
      purchaserName: "Alice Smith",
      seller: "Apple Store",
      purchaseDate: "2025-01-15",
      brand: "Apple",
      model: "Series 8",
      price: "$399.00"
    };
  }
}
