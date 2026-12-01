import { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service";
import AppError from "../../error/error";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {

    try {

        const { title, description, category, date, location, total_seats, price } = req.body ?? {};

        if (typeof title !== "string" || !title.trim() ||
            typeof description !== "string" || !description.trim() ||
            typeof category !== "string" || !category.trim() ||
            typeof date !== "string" || !date.trim() ||
            typeof location !== "string" || !location.trim() ||
            total_seats === undefined || price === undefined) {
            return res.status(400).json({
                success: false,
                message: 'All event fields are required',
            })
        }

        if (!Number.isInteger(total_seats) || total_seats <= 0 || typeof price != 'number'
            || price < 0 || !Number.isFinite(price) || Number.isNaN(Date.parse(date))) {

            return res.status(400).json({
                success: false,
                message: 'Invalid event information',

            })
        }


        const result = await eventService.createEventIntoDB(
            req.body,
            req.user!.id
        )

        return res.status(201).json({
            success: true,
            message: 'Event created successfully',
            data: result,
        })



    } catch (error) {
        next(error)
    }
}

const getAllEvents = async (req: Request, res: Response, next: NextFunction) => {

    try {

        const search = req.query.search;

        if (search !== undefined && typeof search !== "string") {
            return res.status(400).json({
                success: false,
                message: 'Invalid search parameter',
            })
        }

        const result = await eventService.getAllEventsFromDB(search);
        return res.status(200).json({
            success: true,
            message: 'Events retrieved successfully',
            data: result,
        })
    } catch (error) {
        next(error)
    }
}


const getSingleEvent = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(400, "Invalid event ID");
        }

        const result = await eventService.getSingleEventFromDB(id);

        if (!result) {
            throw new AppError(404, "Event not found");
        }

        return res.status(200).json({
            success: true,
            message: 'Event retrieved successfully',
            data: result,

        })

    } catch (error) {
        next(error);
    }


}

const updateEvent = async (req: Request, res: Response, next : NextFunction) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(400, "Invalid event ID");

        }

        const result = await eventService.updateEventIntoDB(id, req.user!.id, req.body ?? {});

        if (result.status === "not_found") {
            throw new AppError(404, "Event not found");
        }

        if (result.status === "forbidden") {
            throw new AppError(403, "You are not allowed to update this event");
        }

        return res.status(200).json({
            success: true,
            message: 'Event updated successfully',
            data: result
        })
    } catch (error) {
        next(error)

    }
}


const deleteEvent = async (req: Request, res: Response, next : NextFunction) => {
    try {

        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            throw new AppError(400, "Invalid event ID");
        }

        const result = await eventService.deleteEventFromDB(id, req.user!.id);

        if (result.status === "not_found") {
            throw new AppError(404, "Event not found");
        }

        if (result.status === "forbidden") {
            throw new AppError(403, "You are not allowed to delete this event");
        }

        if (result.status === "has_bookings") {
            throw new AppError(400, "Cannot delete event with confirmed bookings");
        }

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully",
            data: null,
        });

    } catch (error) {
        next(error);
    }
};


export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent,
}
