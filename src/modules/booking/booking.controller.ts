import { Request, Response } from "express";
import { bookingService } from "./booking.service";

const bookEvent = async (req : Request , res : Response) => {

    try {
        const {event_id, tickets_booked} = req.body;

        if( !Number.isInteger(event_id) || event_id <= 0 ||

         !Number.isInteger(tickets_booked) || tickets_booked <= 0 )
         
         {   
           
            return res.status(400).json({
                success: false,
                message: "Invalid event_id or tickets_booked",
            });
         }

          const result = await bookingService.bookEventIntoDB( req.user!.id, { event_id, tickets_booked });

        if (result.status === "not_found") {
            return res.status(404).json({
                success: false,
                message: "Event not found",
            });
        }

        if (result.status === "own_event") {
            return res.status(403).json({
                success: false,
                message: "You cannot book your own event",
            });
        }

        if (result.status === "event_passed") {
            return res.status(400).json({
                success: false,
                message: "Cannot book an event that has already passed",
            });
        }

        if (result.status === "insufficient_seats") {
            return res.status(400).json({
                success: false,
                message: "Insufficient available seats for this event",
            });
        }

         return res.status(201).json({
            success: true,
            message: "Tickets booked successfully",
            data: result.data,
        });



    } catch (error : any) {
        console.error(error);

        return res.status(500).json({
            success : false,
            message : 'Internal server error',
        })
        
    }
}

const getMyBookings = async (req: Request, res: Response) => {
    try {
        const result = await bookingService.getMyBookingsFromDB(
            req.user!.id
        );

        return res.status(200).json({
            success: true,
            message: "My bookings retrieved successfully",
            data: result,
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


export const bookingController = {
    bookEvent,
    getMyBookings,
    



}