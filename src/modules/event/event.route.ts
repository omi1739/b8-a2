import { Router } from 'express';
import auth from '../../middleware/auth';
import authorizrdRole from '../../middleware/role';
import { eventController } from './event.controller';

const router = Router();

router.post('/', auth, authorizrdRole('organizer'), eventController.createEvent)

export const eventRouter = router;