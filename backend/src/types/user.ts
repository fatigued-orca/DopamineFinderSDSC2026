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
    createdAt: Date;
    updatedAt: Date;
  }
