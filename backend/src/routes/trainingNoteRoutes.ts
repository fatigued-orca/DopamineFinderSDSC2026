import { Router } from 'express';
import { createNote, getNoteById, getNotes } from '../controllers/trainingNoteController';
import { validateTrainingNoteBody } from '../middleware/validateTrainingNoteBody';

const trainingNoteRoutes = Router();

trainingNoteRoutes.get('/', getNotes);
trainingNoteRoutes.get('/:noteId', getNoteById);
trainingNoteRoutes.post('/', validateTrainingNoteBody, createNote);

export { trainingNoteRoutes };