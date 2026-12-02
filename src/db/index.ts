import { Pool } from 'pg'
import config from '../config';

export const pool = new Pool({
    connectionString: config.connection_string,
    max: 5,
    idleTimeoutMillis: 30_000,
})

const createTables = async () => {
    try {

        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
             id SERIAL PRIMARY KEY,
             name VARCHAR(255) NOT NULL,
             email VARCHAR(255) UNIQUE NOT NULL,
             password VARCHAR(255) NOT NULL,

             role VARCHAR(25) NOT NULL DEFAULT 'attendee'
             CHECK (role IN('attendee','organizer')),

             created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
             updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            );
            `)

        await pool.query(`
              CREATE TABLE IF NOT EXISTS events (
                 id SERIAL PRIMARY KEY,
                 organizer_id INTEGER NOT NULL REFERENCES users(id),
                 title VARCHAR(255) NOT NULL,
                 description TEXT NOT NULL,
                 category VARCHAR(100) NOT NULL,

                 date TIMESTAMPTZ NOT NULL,
                 location VARCHAR(255) NOT NULL,

                 total_seats INTEGER NOT NULL CHECK (total_seats > 0),
                 available_seats INTEGER NOT NULL CHECK (available_seats >= 0),
                 price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),

                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                CHECK (available_seats <= total_seats)
                ) 
                `)

        await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings (
                id SERIAL PRIMARY KEY,
                attendee_id INTEGER NOT NULL REFERENCES users(id),
                event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
                tickets_booked INTEGER NOT NULL CHECK (tickets_booked > 0),
                total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
                status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
                CHECK (status IN ('confirmed', 'cancelled')),

                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`)

        console.log('Database connected');


    } catch (error) {
        // console.log(error);
        console.error('Database initialisation failed' , error);

        throw error;

    }
}

let initPromise: Promise<void> | null = null;


export const initDB = () => {
    if (!initPromise) {
        initPromise = createTables().catch((error) => {
         
            initPromise = null;
            throw error;
        });
    }

    return initPromise;
}

export const ensureDB = initDB;
