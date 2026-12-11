import { Router } from 'express';
import { validate } from '../../common/middlewares/validate.js';
import { authenticate } from '../auth/auth.middleware.js';
import * as availabilityController from './availability.controller.js';
import { createAvailabilitySchema } from './availability.validator.js';

const router = Router();

router.post('/', authenticate, validate({ body: createAvailabilitySchema }), availabilityController.create);

export default router;
