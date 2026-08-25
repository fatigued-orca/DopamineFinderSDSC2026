import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/httpError';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 5;

type AttemptWindow = { count: number; resetsAt: number };
const attemptsByIp = new Map<string, AttemptWindow>();

export function passwordResetRateLimit(request: Request, response: Response, next: NextFunction): void {
  const now = Date.now();

  if (attemptsByIp.size > 1000) {
    for (const [ip, attempt] of attemptsByIp) {
      if (attempt.resetsAt <= now) attemptsByIp.delete(ip);
    }
  }

  const key = request.ip || request.socket.remoteAddress || 'unknown';
  const current = attemptsByIp.get(key);
  const window = !current || current.resetsAt <= now
    ? { count: 0, resetsAt: now + WINDOW_MS }
    : current;

  window.count += 1;
  attemptsByIp.set(key, window);

  if (window.count > MAX_REQUESTS) {
    response.setHeader('Retry-After', Math.ceil((window.resetsAt - now) / 1000));
    throw new HttpError(429, 'Too many password reset requests. Please try again later.');
  }

  next();
}
