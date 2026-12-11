import { Router } from 'express';
import { validate } from '../../common/middlewares/validate.js';
import { authLimiter } from '../../common/middlewares/rateLimiter.js';
import * as authController from './auth.controller.js';
import { loginSchema, registerSchema } from './auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validate({ body: registerSchema }), authController.register);
router.post('/login', authLimiter, validate({ body: loginSchema }), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);

export default router;
