import { Router } from "express";
import auth from "../../middleware/auth";
import { bookingController } from "./booking.controller";

const router = Router();

router.post('/', auth, bookingController.bookEvent )
router.get('/' , auth, bookingController.getMyBookings);

router.patch('/:id/cancel', auth , bookingController.cancelBooking);

export const bookingRouter = router;