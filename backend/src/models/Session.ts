import { Schema, model, type Types } from 'mongoose';

export interface Session {
  user: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
}

const sessionSchema = new Schema<Session>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  // MongoDB deletes the session once this time has passed.
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const SessionModel = model<Session>('Session', sessionSchema);
