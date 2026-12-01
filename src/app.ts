import express, { Application, json, Request, Response } from 'express';
import { authRoute } from './modules/auth/auth.route';
import { eventRouter } from './modules/event/event.route';
import { bookingRouter } from './modules/booking/booking.route';

const app : Application = express();

app.use(express.json());
app.use(express.urlencoded({extended : true}));

app.use('/api/v1/auth', authRoute )

app.use('/api/v1/events', eventRouter)

app.use('/api/v1/booking' , bookingRouter);

app.get('/',(req : Request, res : Response) => {
    res.status(200).json({
        success : true,
        message : "This is root route",
        autheor : 'OMIBOSS',
    })
}) 


export default app;