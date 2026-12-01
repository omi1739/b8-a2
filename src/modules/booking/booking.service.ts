import { pool } from "../../db";
import { bookEventPayload } from "./booking.interface";

const bookEventIntoDB = async (attendeeId : number , payload : bookEventPayload) => {
    const {event_id, tickets_booked} = payload;
    const client = await pool.connect();

    try {
        await client.query("BEGIN")

        const event = await client.query(
            `SELECT * FROM events
             WHERE id = $1
             FOR UPDATE`,
            [event_id]
        );

        if (event.rows.length === 0) {
            await client.query("ROLLBACK");
            return { status: "not_found" };
        }

        const eventData = event.rows[0];


         if (eventData.organizer_id === attendeeId) {
            await client.query("ROLLBACK");
            return { status: "own_event" };
        }


        if (new Date(eventData.date).getTime() <= Date.now()) {
            await client.query("ROLLBACK");
            return { status: "event_passed" };
        }

         if (eventData.available_seats < tickets_booked) {
            await client.query("ROLLBACK");
            return { status: "insufficient_seats" };
        }

         await client.query(
            `UPDATE events
             SET available_seats = available_seats - $1,
                 updated_at = NOW()
             WHERE id = $2`,
            [tickets_booked, event_id]
        );

       const booking = await client.query(
    `INSERT INTO bookings
     (attendee_id, event_id, tickets_booked, total_price, status)
     SELECT $1, id, $3::INTEGER, price * $3::INTEGER, 'confirmed'
     FROM events
     WHERE id = $2
     RETURNING *`,
    [attendeeId, event_id, tickets_booked]
);

        await client.query("COMMIT");

        return {
            status: "booked",
            data: booking.rows[0]
        };

    } catch (error : any) {
        await client.query("ROLLBACK")

        throw error;

    }

    finally{
        client.release();
    }
}

export const bookingService = {
    bookEventIntoDB,

}