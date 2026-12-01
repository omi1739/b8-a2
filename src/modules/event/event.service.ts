import { response } from "express";
import { pool } from "../../db";
import { CreateEventPayload } from "./event.interface";

const createEventIntoDB = async (payload: CreateEventPayload, organizerID: number) => {

    const { title, description, category, date, location, total_seats, price } = payload;

    const result = await pool.query(
        `INSERT INTO events
  (title, description, category, date, location, total_seats,
   available_seats, price, organizer_id)
  
   VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
  RETURNING *`,
        [title, description, category, date, location, total_seats, price, organizerID]
    );
    return result.rows[0];

}


const getAllEventsFromDB = async (search?: string) => {

    const result = await pool.query(`
        SELECT * FROM events
        WHERE ($1::text IS NULL
        OR title ILIKE $1
        OR description ILIKE $1)
        ORDER BY created_at DESC `, [search ? `%${search}%` : null]
    );

    return result.rows;
}


const getSingleUserFromDB = async (id: number) => {

    const result = await pool.query(`
        SELECT events.*,
        users.id AS organizer_user_id,
        users.name AS organizer_name,
        users.email AS organizer_email

        FROM events 
        JOIN users ON events.organizer_id = users.id
        WHERE events.id= $1
        `, [id]);


    if (result.rows.length === 0) {
        return null;
    }

    const event = result.rows[0];

    return {
        ...event,
        organizer: {
            id: event.organizer_user_id,
            name: event.organizer_name,
            email: event.organizer_email,
        }
    }

}


const updateEventIntoDB = async (id: number, organizerId: number, payload: Record<string, unknown>) => {

    const client = await pool.connect();

    try {
        await client.query("BEGIN");
        const event = await client.query(`
            SELECT * FROM events
            WHERE id=$1 AND organizer_id=$2
            FOR UPDATE`,
            [id, organizerId]
        );

        if (event.rows.length === 0) {
            await client.query("ROLLBACK")
            return null;
        }
        const allowedFields = ['title', 'description', 'category', 'date', 'location', 'total_seats', 'price']

        const fields = Object.keys(payload).filter(field =>
            allowedFields.includes(field)
        )

        if (fields.length === 0) {
            await client.query("ROLLBACK");
            throw new Error("No valid fields provided");
        }

        let availableSeats = event.rows[0].available_seats;

        if (fields.includes("total_seats")) {
            const booked = await client.query(`
            SELECT COALESCE(SUM(tickets_booked), 0) AS sold 
            FROM bookings
            WHERE event_id = $1 AND status = 'confirmed' `,

                [id]
            );

            const sold = Number(booked.rows[0].sold);
            const newTotalSeats = payload.total_seats as number;

            if (!Number.isInteger(newTotalSeats) || newTotalSeats <= 0) {
                await client.query("ROLLBACK");
                throw new Error('Invalid total seates');
            }

            if (newTotalSeats < sold) {
                await client.query(`ROLLBACK`);
                throw new Error(' total seats can not be less than booked seats');
            }

            availableSeats = newTotalSeats - sold;

        }

        const values = fields.map(field => payload[field]);
        const setClauses = fields.map(
            (field, index) => `${field} =$${index + 1}`
        );

        if (fields.includes("total_seats")) {
            values.push(availableSeats);
            setClauses.push(`available_seats = $${values.length}`)
        }
        values.push(id);

        const result = await client.query(`UPDATE events 
        SET ${setClauses.join(", ")}, updated_at = NOW()
        WHERE id = $${values.length} RETURNING *`,
            values
        )

        await client.query("COMMIT");

        return result.rows[0]

    } catch (error: any) {
        throw error;
    }
    finally {
        client.release();
    }
}


const deleteEventFromDB = async (id: number, organizerId: number) => {

    const client = await pool.connect();

    try {
        await client.query("BEGIN")

        const event = await client.query(`
            SELECT * FROM events 
            WHERE id = $1
            FOR UPDATE`,
            [id]
        );

        if (event.rows.length === 0) {

            await client.query("ROLLBACK");
            return {
                status: " Not found",

            }
        }


        if (event.rows[0].organizer_id !== organizerId) {
            await client.query("ROLLBACK")

            return { 
                status: "Forbidden", 
             }
        }

        const bookings = await client.query(`
            SELECT id FROM bookings
            WHERE event_id = $1 AND status ='confirmed' `, [id]);

            if(bookings.rows.length > 0){
                await client.query("ROLLBACK")

                return {
                    status : "has_bookings",


                }
            }
            await client.query(`DELETE FROM events 
                WHERE id = $1`, [id]);

             await client.query("COMMIT");
             
             return {
                status : "DELETED SUCCESSFULLY",
             }
    } catch (error : any) {
        throw error;
    }
    finally {
        client.release();
    }
}



export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleUserFromDB,
    updateEventIntoDB,
    deleteEventFromDB,
    


}