
import { TicketDAO } from '../dao/ticket.dao.js';

export class TicketRepository {
  constructor(dao = new TicketDAO()) {
    this.dao = dao;
  }

  create(data) {
    return this.dao.create(data);
  }

  getById(id) {
    return this.dao.findById(id);
  }

  // cupo ocupado: suma de quantity de tickets "confirmed" del evento
  countConfirmed(eventId) {
    return this.dao.countConfirmedByEvent(eventId);
  }

  // ticket activo (confirmed) del usuario en ese evento: sirve para detectar duplicados
  getActiveByEventAndUser(eventId, userId) {
    return this.dao.findActiveByEventAndUser(eventId, userId);
  }

  listByUser(userId) {
    return this.dao.findByUser(userId);
  }

  listByEvent(eventId) {
    return this.dao.findByEvent(eventId);
  }

  cancelById(id) {
    return this.dao.cancelById(id);
  }
}