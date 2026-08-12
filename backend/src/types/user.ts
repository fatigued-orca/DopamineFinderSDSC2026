import type { AvatarConfig } from "./avatar";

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
    experience: number;
    avatar: AvatarConfig;
    createdAt: Date;
    updatedAt: Date;
  }
