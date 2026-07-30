import mongoose, { Schema, Document } from 'mongoose';

export interface IReview extends Document {
  rating: number;
  review: string;
  productId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
}

const ReviewSchema: Schema = new Schema({
  rating: {
    type: Number,
    required: true,
    min: 0,
    max: 5
  },
  review: {
    type: String,
    required: true,
    maxlength: 2500 // 2500 character limit
  },
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

export default mongoose.model<IReview>('Review', ReviewSchema);