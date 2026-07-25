export interface AddressInput {
  line1: string;
  city: string;
  state: string;
  zip: string;
}

export interface AccountCreateRequest {
  name: string;
  email: string;
  password: string;
  address?: AddressInput;
}

export interface AccountResponse {
  id: string;
  name: string;
  email: string;
  address?: AddressInput;
  cart: Array<{ productId: string; quantity: number }>;
}
