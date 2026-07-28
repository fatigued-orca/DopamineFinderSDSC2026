import { Schema, model, type HydratedDocument } from 'mongoose';
import type { TrainingNoteInput } from '../types/trainingNote';

export interface TrainingNote extends TrainingNoteInput {
	createdAt: Date;
	updatedAt: Date;
}

export type TrainingNoteDocument = HydratedDocument<TrainingNote>;

const trainingNoteSchema = new Schema<TrainingNote>(
	{
		title: {
			type: String,
			required: true,
			trim: true,
			maxlength: 120,
		},
		content: {
			type: String,
			required: true,
			trim: true,
			maxlength: 1000,
		},
	},
	{
		timestamps: true,
	},
);

trainingNoteSchema.index({ createdAt: -1 });

export const TrainingNoteModel = model<TrainingNote>('TrainingNote', trainingNoteSchema);