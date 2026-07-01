import type { Request, Response } from 'express';
import { createTrainingNote, getTrainingNoteById, listTrainingNotes } from '../services/trainingNoteService';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

export const createNote = asyncHandler(async (request: Request, response: Response) => {
	const note = await createTrainingNote(request.body);
	response.status(201).json(note);
});

export const getNotes = asyncHandler(async (_request: Request, response: Response) => {
	const notes = await listTrainingNotes();
	response.json(notes);
});

export const getNoteById = asyncHandler(async (request: Request, response: Response) => {
	const { noteId } = request.params;

	if (Array.isArray(noteId)) {
		throw new HttpError(400, 'Invalid training note id.');
	}

	const note = await getTrainingNoteById(noteId);
	response.json(note);
});