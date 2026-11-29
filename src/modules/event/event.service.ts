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

export const eventService = {
    createEventIntoDB,
}