import type { NextFunction, Request, Response } from 'express';
import { Types } from 'mongoose';
import { HttpError } from '../utils/httpError';

const MESSAGE_MAX_LENGTH = 300;

export function validateCreateGiftBody(request: Request, _response: Response, next: NextFunction): void {
	const body = request.body as Record<string, unknown>;

	const items = body.items;
	if (!Array.isArray(items) || items.length === 0) {
		next(new HttpError(400, 'At least one gift item is required.'));
		return;
	}

	for (const rawItem of items) {
		const item = (rawItem ?? {}) as Record<string, unknown>;

		if (typeof item.productId !== 'string' || !Types.ObjectId.isValid(item.productId)) {
			next(new HttpError(400, 'Each gift item requires a valid productId.'));
			return;
		}

		if (
			item.quantity !== undefined &&
			(typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) || item.quantity < 1)
		) {
			next(new HttpError(400, 'Item quantity must be a positive integer.'));
			return;
		}
	}

	const recipient = body.recipient as Record<string, unknown> | undefined;
	if (!recipient || (recipient.mode !== 'friend' && recipient.mode !== 'code')) {
		next(new HttpError(400, 'recipient.mode must be "friend" or "code".'));
		return;
	}

	if (recipient.mode === 'friend' && (typeof recipient.friendId !== 'string' || !Types.ObjectId.isValid(recipient.friendId))) {
		next(new HttpError(400, 'recipient.friendId must be a valid id.'));
		return;
	}

	if (recipient.mode === 'code' && (typeof recipient.friendCode !== 'string' || recipient.friendCode.trim().length === 0)) {
		next(new HttpError(400, 'recipient.friendCode is required.'));
		return;
	}

	if (body.message !== undefined && (typeof body.message !== 'string' || body.message.length > MESSAGE_MAX_LENGTH)) {
		next(new HttpError(400, `message must be a string of at most ${MESSAGE_MAX_LENGTH} characters.`));
		return;
	}

	const delivery = body.delivery as Record<string, unknown> | undefined;
	if (!delivery || (delivery.mode !== 'now' && delivery.mode !== 'schedule')) {
		next(new HttpError(400, 'delivery.mode must be "now" or "schedule".'));
		return;
	}

	if (delivery.mode === 'schedule') {
		if (typeof delivery.scheduledFor !== 'string' || Number.isNaN(Date.parse(delivery.scheduledFor))) {
			next(new HttpError(400, 'delivery.scheduledFor must be a valid date-time when scheduling.'));
			return;
		}

		if (new Date(delivery.scheduledFor).getTime() <= Date.now()) {
			next(new HttpError(400, 'delivery.scheduledFor must be in the future.'));
			return;
		}

		if (delivery.timeZone !== undefined && typeof delivery.timeZone !== 'string') {
			next(new HttpError(400, 'delivery.timeZone must be a string when provided.'));
			return;
		}
	}

	next();
}
