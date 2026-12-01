import { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service";
import AppError from "../../error/error";



const bookEvent = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const { event_id, tickets_booked } = req.body ?? {};

        if (!Number.isInteger(event_id) || event_id <= 0 ||

            !Number.isInteger(tickets_booked) || tickets_booked <= 0) {

            return res.status(400).json({
                success: false,
                message: "Invalid event_id or tickets_booked",
            });
        }

        const result = await bookingService.bookEventIntoDB(req.user!.id, { event_id, tickets_booked });

        if (result.status === "not_found") {
            throw new AppError(404, "Event not found");
        }

        if (result.status === "own_event") {
            throw new AppError(403, "You cannot book your own event");
        }

        if (result.status === "event_passed") {
            throw new AppError(400, "Cannot book an event that has already passed");
        }

        if (result.status === "insufficient_seats") {
            throw new AppError(400, "Insufficient available seats for this event");
        }


        return res.status(201).json({
            success: true,
            message: "Tickets booked successfully",
            data: result.data,
        });



    } catch (error: any) {
        next(error);

    }
}

const getMyBookings = async (req: Request, res: Response, next: NextFunction) => {
   
   
    try {
       
       
        const result = await bookingService.getMyBookingsFromDB(
            req.user!.id
        );

        return res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully",
            data: result,
        });

    } 
    
    catch (error) {
        next(error);
    }
};

const cancelBooking = async (req: Request, res: Response, next: NextFunction) => {
 
 
    try {


        const bookingId = Number(req.params.id);

        if (!Number.isInteger(bookingId) || bookingId <= 0) {
            throw new AppError(400, "Invalid booking ID");
        }

        const result = await bookingService.cancelBookingFromDB(
            bookingId,
            req.user!.id
        );

        

        if (result.status === "not_found") {
            throw new AppError(404, "Booking not found");
        }


        if (result.status === "forbidden") {
            
            throw new AppError(403, "You are not allowed to cancel this booking");
        }

        if (result.status === "already_cancelled") {
            throw new AppError(409, "Booking is already cancelled" );
        }

        if (result.status === "event_passed")  {
            throw new AppError(400, "Cannot cancel booking after the event has passed");
        }

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            data: result.data,
        });

    } catch (error) {
        next(error);
    }
};

export const bookingController = {
    bookEvent,
    getMyBookings,
    cancelBooking,
}