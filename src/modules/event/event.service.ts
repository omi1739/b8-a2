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
        ORDER BY created_at DESC `,[search ? `%${search}%`: null]
    );

    return result.rows;
}


const getSingleUserFromDB = async (id : number) => {

    const result = await pool.query(`
        SELECT events.*,
        users.id AS organizer_user_id,
        users.name AS organizer_name,
        users.email AS organizer_email

        FROM events 
        JOIN users ON events.organizer_id = users.id
        WHERE events.id= $1
        `, [id]);

       
        if(result.rows.length === 0){
            return null;
        }

        const event = result.rows[0];

        return {
            ...event,
            organizer: {
                id : event.organizer_user_id,
                name: event.organizer_name,
                email: event.organizer_email,
            }
        }

}


export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleUserFromDB,

}