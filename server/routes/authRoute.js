import express from 'express'
import {signup, signin, google} from '../controllers/authController.js'
import { createRateLimit } from "../middleware/rateLimit.js"

const router=express.Router();

router.post('/signup', createRateLimit({ max: 8, windowMs: 15 * 60 * 1000 }), signup);
router.post('/signin', createRateLimit({ max: 10, windowMs: 15 * 60 * 1000 }), signin);
router.post('/google', createRateLimit({ max: 10, windowMs: 15 * 60 * 1000 }), google);

export default router;