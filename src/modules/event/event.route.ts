import { Router } from 'express';
import auth from '../../middleware/auth';
import authorizrdRole from '../../middleware/role';
import { eventController } from './event.controller';

const router = Router();

router.post('/', auth, authorizrdRole('organizer'), eventController.createEvent);

router.get('/', eventController.getAllEvents);
router.get('/:id', eventController.getSingleEvent)

router.patch('/:id', auth, authorizrdRole('organizer'), eventController.updateEvent);
router.delete('/:id' , auth, authorizrdRole('organizer'), eventController.deleteEvent);

export const eventRouter = router;