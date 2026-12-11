import { Schema, model } from 'mongoose';

/**
 * One document per signed-in device. The refresh token carries the session id
 * (jti), so deleting the document revokes the token. Mongo's TTL monitor
 * removes expired sessions on its own.
 */
const sessionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const SessionModel = model('Session', sessionSchema);
