import { Schema, model } from 'mongoose';

/** A shareable public link through which visitors book the owner's availability. */
const bookingLinkSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export const BookingLinkModel = model('BookingLink', bookingLinkSchema);
