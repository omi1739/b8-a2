import { Router } from "express";
import auth from "../../middleware/auth";
import { bookingController } from "./booking.controller";

const router = Router();

router.post('/', auth, bookingController.bookEvent )


export const bookingRouter = router;