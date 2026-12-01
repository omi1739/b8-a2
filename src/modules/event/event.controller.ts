import { Request, Response } from "express";
import { eventService } from "./event.service";

const createEvent = async (req: Request, res: Response) => {

    try {

        const { title, description, category, date, location, total_seats, price } = req.body;

        if (!title || !description || !category || !date || 
            !location || total_seats === undefined || price === undefined){
                return res.status(400).json({
                    success : false,
                    message : 'All event fields are required',
                })
            }

            if(!Number.isInteger(total_seats) || total_seats <= 0 || typeof price != 'number' 
            || price < 0 || !Number.isFinite(price) || Number.isNaN(Date.parse(date))){
                
                return res.status(400).json({
                    success : false,
                    message : 'Invalid event information',

                })
            }


            const result = await eventService.createEventIntoDB(
                req.body,
                req.user!.id
            )

            return res.status(201).json({
                success : true,
                message : 'Event created successfully',
                data : result,
            })



    } catch (error : any) {
      console.error(error);
        return res.status(500).json({
            success : false,
            message : 'Internal server error',
        })
    }
}

const getAllEvents = async (req: Request, res : Response) => {

    try {
        
        const search = req.query.search;

        if(search !== undefined && typeof search !== "string"){
            return res.status(400).json({
                success : false,
                message : 'Invalid search parameter',
            })
        }

        const result = await eventService.getAllEventsFromDB(search);
        return res.status(200).json({
            success : true,
            message : 'Events retrieved successfully',
            data : result,
        })
    } catch (error : any) {
        console.error(error);
        return res.status(500).json({
            success : false,
            message : 'Internal server error',
        })
    }
}


const getSingleEvent = async (req : Request, res : Response) => {

    try {
        const id = Number(req.params.id);

        if(!Number.isInteger(id) || id<0){
            return res.status(400).json({
                success : false,
                message : 'Invalid event id',
            })
        }

        const result = await eventService.getSingleUserFromDB(id);

        if(!result){
            return res.status(404).json({
                success : false,
                message : 'Event not found',

            })
        }

        return res.status(200).json({
            success : true,
            message : 'Event retrived successfully',
            data : result,

        })

    } catch (error : any) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message : 'Internal server error',

        })
    }


}

const updateEvent = async (req : Request, res : Response) =>{
    try {
        const id = Number(req.params.id);

        if(!Number.isInteger(id) || id <= 0){
            return res.status(400).json({
                success : false,
                message : 'Invalid event id',
            })
        }

        const result = await eventService.updateEventIntoDB(id, req.user!.id ,  req.body);

        if(!result){
            return res.status(404).json({
                success : false,
                message : 'Event not found',
            })
        }
        

        return res.status(200).json({
            success : true,
            message : 'Event updated successfully',
            data : result
        })
    } catch (error : any) {
        console.error(error);

        return res.status(500).json({
            success : false,
            message : 'Internal server error',
        })
        
    }
}


const deleteEvent = async (req: Request, res: Response) => {
    try {


        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            
            return res.status(400).json({
                success: false,
                message: "Invalid event id",
            });
        }

        const result = await eventService.deleteEventFromDB( id ,  req.user!.id);

        if (result.status === "not_found") {
            return res.status(404).json({
                success: false,
                message: "Event not found",
            });
        }

        if (result.status === "forbidden") {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to delete this event",
            });
        }

        if (result.status === "has_bookings") {
            return res.status(400).json({
                success: false,
                message: "Cannot delete event with confirmed bookings",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully",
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


export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
updateEvent,
deleteEvent,


}