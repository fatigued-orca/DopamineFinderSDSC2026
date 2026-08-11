export interface RegisterUserInput {
    email: string;
    password: string;
    name?: string;
  }
  
  export interface LoginUserInput {
    email: string;
    password: string;
  }
  
  export interface UserResponse {
    id: string;
    email: string;
    name?: string;
    orders: string[];
    currencyBalance: number;
    hasReceivedDopumGrant: boolean;
    experience: number;
    createdAt: Date;
    updatedAt: Date;
  }
