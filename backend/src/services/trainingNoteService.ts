import { Types } from 'mongoose';
import { TrainingNoteModel } from '../models/trainingNote';
import type { TrainingNoteInput } from '../types/trainingNote';
import { HttpError } from '../utils/httpError';

export async function createTrainingNote(input: TrainingNoteInput) {
	const createdNote = await TrainingNoteModel.create({
		title: input.title.trim(),
		content: input.content.trim(),
	});

	return createdNote;
}

export async function listTrainingNotes() {
	return TrainingNoteModel.find().sort({ createdAt: -1 }).exec();
}

export async function getTrainingNoteById(noteId: string) {
	if (!Types.ObjectId.isValid(noteId)) {
		throw new HttpError(400, 'Invalid training note id.');
	}

	const note = await TrainingNoteModel.findById(noteId).exec();

	if (!note) {
		throw new HttpError(404, 'Training note not found.');
	}

	return note;
}