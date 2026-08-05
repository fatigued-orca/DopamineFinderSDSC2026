import { request } from './client';

export const scavengerHuntApi = {
  /**
   * Check if the user has completed the current scavenger hunt
   */
  async checkCompletion(): Promise<{ 
    userId?: string;
    scavengerChallengeId?: string;
    completedAt?: Date;
    createdAt?: Date;
  }> {
    try {
      const response = await request<{ 
        userId?: string;
        scavengerChallengeId?: string;
        completedAt?: Date;
        createdAt?: Date;
      }>(
        '/api/scavenger-hunt/completions/active'
      );
      return response;
    } catch (error) {
      console.error('Failed to check scavenger hunt completion:', error);
      throw error;
    }
  }
};