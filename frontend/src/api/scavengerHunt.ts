import { request } from './client';

export const scavengerHuntApi = {
  /**
   * Check if the user has completed the current scavenger hunt
   */
  async checkCompletion(): Promise<{ 
    userId?: string;
    ScavengerHuntId?: string;
    completedAt?: Date;
    createdAt?: Date;
  }> {
    try {
      const response = await request<{ 
        userId?: string;
        ScavengerHuntId?: string;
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
  },

  async getHint(): Promise<{ hint?: string | null; timeRemaining?: {hours: number, minutes: number}; expiresAt?: string }> {
    try {
      const response = await request<{ hint?: string | null; timeRemaining?: {hours: number, minutes: number}; expiresAt?: string }>(
        '/api/scavenger-hunt/hint'
      );
      return response;
    } catch (error) {
      console.error('Failed to fetch scavenger hunt hint:', error);
      throw error;
    }
  },

  async getHuntItemDetails(): Promise<{ productName?: string; productImageURL?: string }> {
    try {
      const response = await request<{ productName?: string; productImageURL?: string }>(
        '/api/scavenger-hunt/current'
      );
      return response;  
    } catch (error) {
      console.error('Failed to fetch scavenger hunt item details:', error);
      throw error;
    }
  },

  async startScavengerHuntSession(): Promise<{ message: string }> {
    try {
      const response = await request<{ message: string }>(
        '/api/scavenger-hunt/start',
        {
          method: 'POST',
        }
      );
      return response;
    } catch (error) {
      console.error('Failed to start scavenger hunt session:', error);
      throw error;
    }
  },

  async isScavengerHuntStarted(): Promise<{ started: boolean }> {
    try {
      const response = await request<{ started: boolean }>(
        '/api/scavenger-hunt/started'
      );
      return response;
    } catch (error) {
      console.error('Failed to check if scavenger hunt is started:', error);
      throw error;
    }
  },
};