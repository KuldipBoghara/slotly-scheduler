import { AppError } from '../../common/errors/AppError.js';
import { AvailabilityModel } from './availability.model.js';

interface CreateAvailabilityInput {
  startAt: Date;
  endAt: Date;
}

export interface AvailabilityDto {
  id: string;
  startAt: Date;
  endAt: Date;
}

export const createAvailability = async (
  userId: string,
  { startAt, endAt }: CreateAvailabilityInput,
): Promise<AvailabilityDto> => {
  // Overlapping windows would produce duplicate / misaligned slots, so reject them.
  // ponytail: check-then-insert can race for two simultaneous saves by the same user; acceptable for a single owner's UI.
  const overlapping = await AvailabilityModel.exists({ user: userId, startAt: { $lt: endAt }, endAt: { $gt: startAt } });
  if (overlapping) {
    throw AppError.conflict('This time overlaps with availability you have already saved.');
  }

  const availability = await AvailabilityModel.create({ user: userId, startAt, endAt });
  return { id: availability.id, startAt: availability.startAt, endAt: availability.endAt };
};
