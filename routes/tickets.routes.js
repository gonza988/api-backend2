import { Router } from 'express';
import { getMyTickets, cancelTicket } from '../controllers/tickets.controller.js';
import { auth } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorizeRoles.middleware.js';
import { getEventTickets, createTicket } from '../controllers/tickets.controller.js';
// routes/tickets.router.js  (montado en /api/tickets)

const router = Router();
router.get('/my-tickets', auth, getMyTickets);
router.patch('/:tid/cancel', auth, cancelTicket);

// routes/event-tickets.router.js  (montado en /api/events/:eid/tickets)
router.post('/', auth, createTicket);
router.get('/', auth, authorizeRoles('organizer', 'admin'), getEventTickets);

export default router;