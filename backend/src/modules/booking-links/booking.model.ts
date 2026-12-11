import { Schema, model } from 'mongoose';

const bookingSchema = new Schema(
  {
    link: { type: Schema.Types.ObjectId, ref: 'BookingLink', required: true },
    // Denormalised from the link so the owner's booking list is one indexed query.
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    visitorName: { type: String, required: true, trim: true, maxlength: 60 },
    visitorPhone: { type: String, required: true, trim: true, maxlength: 20 },
  },
  { timestamps: true },
);

// A slot can be booked once per link. Enforced by the database, so two visitors
// racing for the same slot can never both succeed. Also serves the "booked
// slots for this link in a range" query.
bookingSchema.index({ link: 1, startAt: 1 }, { unique: true });

// Owner's upcoming / past bookings, sorted by time.
bookingSchema.index({ owner: 1, startAt: 1 });

export const BookingModel = model('Booking', bookingSchema);
