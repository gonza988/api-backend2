import { Router } from 'express';
import { getMyTickets, cancelTicket } from '../controllers/tickets.controller.js';
import { auth } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/authorizeRoles.middleware.js';
// routes/tickets.router.js  (montado en /api/tickets)

const router = Router();
router.get('/my-tickets', auth, getMyTickets, authorizeRoles('user', 'organizer', 'admin'));
router.patch('/:tid/cancel', auth, cancelTicket, authorizeRoles('user', 'organizer', 'admin'));

export default router;