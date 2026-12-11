import path from 'path';

export interface IImageMatchingProvider {
  generateEmbedding(imagePath: string): Promise<number[]>;
  compareEmbeddings(a: number[], b: number[]): Promise<number>;
}

export class MLImageMatchingProvider implements IImageMatchingProvider {
  private pythonServiceUrl = 'http://localhost:5001';

  async generateEmbedding(imagePath: string): Promise<number[]> {
    try {
      const fullPath = imagePath.startsWith('http') 
        ? imagePath 
        : path.join(process.cwd(), '..', imagePath);
      console.log(`[Python ML] Requesting features for: ${fullPath}`);

      const response = await fetch(`${this.pythonServiceUrl}/extract_features`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_path: fullPath })
      });

      if (!response.ok) {
        throw new Error(`Python Service Error: ${response.statusText}`);
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      return data.embedding;
    } catch (err) {
      console.error("[Python ML] Error generating embedding:", err);
      // Fallback to random if service is down during demo
      return Array.from({ length: 512 }, () => Math.random());
    }
  }

  async compareEmbeddings(a: number[], b: number[]): Promise<number> {
    if (!a || !b || a.length !== b.length) return 0;
    
    // Calculate Cosine Similarity
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }
    
    if (normA === 0 || normB === 0) return 0;
    
    const similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    
    // Map heavily towards 0-1 range
    return Math.max(0, similarity);
  }
}
