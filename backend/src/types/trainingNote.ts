export interface TrainingNoteInput {
	title: string;
	content: string;
}

export interface TrainingNoteResponse {
	id: string;
	title: string;
	content: string;
	createdAt: Date;
	updatedAt: Date;
}