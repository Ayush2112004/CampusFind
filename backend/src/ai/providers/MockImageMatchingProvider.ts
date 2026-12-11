export interface IImageMatchingProvider {
  generateEmbedding(imagePath: string): Promise<number[]>;
  compareEmbeddings(a: number[], b: number[]): Promise<number>;
}

export class MockImageMatchingProvider implements IImageMatchingProvider {
  async generateEmbedding(imagePath: string): Promise<number[]> {
    console.log(`[Mock AI] Generating embedding for ${imagePath}`);
    // Return a dummy 128-dimensional vector
    return Array.from({ length: 128 }, () => Math.random());
  }

  async compareEmbeddings(a: number[], b: number[]): Promise<number> {
    console.log(`[Mock AI] Comparing embeddings...`);
    // Mock similarity score between 0.60 and 0.98 for demo purposes
    return 0.60 + Math.random() * 0.38;
  }
}
