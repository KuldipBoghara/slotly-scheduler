import { Schema, model } from 'mongoose';

/** A window of time (stored as UTC instants) in which the owner can be booked. */
const availabilitySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
  },
  { timestamps: true },
);

// Serves the overlap check and the public slot range query (user + time range).
availabilitySchema.index({ user: 1, startAt: 1 });

export const AvailabilityModel = model('Availability', availabilitySchema);
