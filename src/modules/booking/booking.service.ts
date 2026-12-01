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


const getMyBookingsFromDB = async (attendeeId: number) => {
    const result = await pool.query(
        `SELECT
            bookings.id,
            bookings.tickets_booked,
            bookings.total_price,
            bookings.status,
            bookings.created_at,
            events.id AS event_id,
            events.title AS event_title,
            events.date AS event_date,
            events.location AS event_location
        FROM bookings
        JOIN events
            ON bookings.event_id = events.id
        WHERE bookings.attendee_id = $1
        ORDER BY bookings.created_at DESC`,
        [attendeeId]
    );

    return result.rows.map(row => ({
        id: row.id,
        event: {
            id: row.event_id,
            title: row.event_title,
            date: row.event_date,
            location: row.event_location,
        },
        tickets_booked: row.tickets_booked,
        total_price: row.total_price,
        status: row.status,
        created_at: row.created_at,
    }));
};

const cancelBookingFromDB = async (bookingId : number , attendeeId : number) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const booking = await client.query(
            `SELECT * FROM bookings
             WHERE id = $1
             FOR UPDATE`,
            [bookingId]
        );

        if (booking.rows.length === 0) {
            await client.query("ROLLBACK");
            return { status: "not_found" };
        }

        const bookingData = booking.rows[0];


        if (bookingData.attendee_id !== attendeeId) {
            await client.query("ROLLBACK");
            return { status: "forbidden" };
        }

        if (bookingData.status === "cancelled") {
            await client.query("ROLLBACK");
            return { status: "already_cancelled" };
        }

        const event = await client.query(
            `SELECT * FROM events
             WHERE id = $1
             FOR UPDATE`,
            [bookingData.event_id]
        );

        const eventData = event.rows[0];

        if (new Date(eventData.date).getTime() <= Date.now()) {
            await client.query("ROLLBACK");
            return { status: "event_passed" };
        }

        const updatedBooking = await client.query(
            `UPDATE bookings
             SET status = 'cancelled',
                 updated_at = NOW()
             WHERE id = $1
             RETURNING *`,
            [bookingId]
        );

        await client.query(
            `UPDATE events
             SET available_seats = available_seats + $1,
                 updated_at = NOW()
             WHERE id = $2`,
            [bookingData.tickets_booked, bookingData.event_id]
        );


        await client.query("COMMIT");

        return { status: "cancelled", data: updatedBooking.rows[0] };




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
    getMyBookingsFromDB,
    cancelBookingFromDB,


}