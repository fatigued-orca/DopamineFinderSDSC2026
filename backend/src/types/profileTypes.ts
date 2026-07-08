export interface ProfileInput {
	firstName: string;
	lastName: string;
	username: string;
	email: string;
}

export type ProfileUpdateInput = Partial<ProfileInput>;

export interface ProfileResponse {
	id: string;
	userId: string;
	firstName: string;
	lastName: string;
	username: string;
	email: string;
	createdAt: Date;
	updatedAt: Date;
}