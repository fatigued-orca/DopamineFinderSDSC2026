import mongoose, { Schema } from 'mongoose';

export interface ScavengerHuntSession {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
}

const ScavengerHuntSessionSchema: Schema = new Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
});

export default mongoose.model<ScavengerHuntSession>('ScavengerHuntSession', ScavengerHuntSessionSchema);