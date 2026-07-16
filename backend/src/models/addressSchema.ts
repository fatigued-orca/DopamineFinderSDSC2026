import { Schema } from "mongoose";
import type { Address } from "../types/address";

export const addressSchema = new Schema<Address>(
  {
    line1: { type: String, required: true, trim: true, maxlength: 200 },
    city: { type: String, required: true, trim: true, maxlength: 100 },
    state: { type: String, required: true, trim: true, maxlength: 100 },
    zip: { type: String, required: true, trim: true, maxlength: 20 },
  },
  { _id: false },
);
