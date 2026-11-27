# Eventify API

API REST para la gestión de eventos, inscripciones (tickets) y usuarios, desarrollada con Node.js y Express siguiendo una arquitectura en capas:

routes → controllers → services → repositories → dao → models
# Descripción

Plataforma de eventos donde:

Los usuarios se registran, inician sesión, exploran eventos publicados y reservan su cupo.
Los organizadores crean y administran sus propios eventos.
Los administradores tienen control total sobre el sistema.
# Tecnologías

Node.js + Express 4 (ES Modules)	Servidor y API REST
MongoDB + Mongoose	Base de datos y modelado
bcrypt	Hash de contraseñas
jsonwebtoken (JWT)	Autenticación
passport (passport-local, passport-custom)	Estrategias de autenticación
cookie-parser	Cookies httpOnly
nodemailer	Emails de confirmación de reserva
dotenv	Variables de entorno
cors, helmet, morgan	Seguridad y logging
nodemon	Recarga en desarrollo
# Instalación
bash
# 1. Clonar el repositorio
git clone https://github.com/gonza988/api-backend2.git
cd api-backend2

# 2. Instalar dependencias
npm install

# 3. Crear el archivo de variables de entorno
cp .env.example .env
# (editar .env con tus valores)

# 4. Levantar el servidor
npm run dev     # desarrollo (nodemon)
npm start       # producción

Requiere tener MongoDB corriendo localmente o un cluster de MongoDB Atlas.

# Variables de entorno

PORT	Puerto del servidor (por defecto 8080)
NODE_ENV	Entorno de ejecución	
MONGO_URL	Cadena de conexión a MongoDB	
JWT_SECRET	Secreto para firmar los JWT
JWT_EXPIRES_IN	Expiración del token (por defecto 1h)	
MAIL_HOST	Host SMTP	
MAIL_PORT	Puerto SMTP (por defecto 587)	
MAIL_USER	Cuenta remitente	
MAIL_PASS	Contraseña o app password	
MAIL_FROM	Remitente que se muestra

# Estructura del proyecto
├── app.js                  # Configuración de Express (middlewares y rutas)
├── server.js               # Punto de entrada: conecta la DB y levanta el servidor
├── config/                 # env, base de datos, passport, mailer
├── routes/                 # Definición de endpoints
├── controllers/            # Manejo de request / response
├── services/               # Lógica de negocio
├── repositories/           # Abstracción del acceso a datos
├── dao/                    # Acceso directo a Mongoose
├── dto/                    # Formato de las respuestas al cliente
├── domain/                 # Reglas de negocio y constantes de eventos
├── models/                 # Esquemas de Mongoose (User, Event, Ticket)
├── middlewares/            # Autenticación y autorización por rol
└── utils/                  # Helpers (hash, jwt, errores, normalización)

# Roles
Rol	Descripción
user	Rol por defecto al registrarse. Puede reservar tickets de eventos publicados.
organizer	Crea y administra sus propios eventos y ve los tickets de ellos.
admin	Acceso total a usuarios, eventos y tickets.

El registro público (POST /api/sessions/register) siempre asigna el rol user, sin importar lo que se envíe en el body.

# Autenticación
El usuario se registra con POST /api/sessions/register (contraseña hasheada con bcrypt).
Hace login con POST /api/sessions/login: Passport valida las credenciales (email + password), se genera un JWT y se guarda en una cookie httpOnly llamada currentUser.
El middleware auth lee la cookie, verifica el JWT y carga req.user. Si el token falta o es inválido, la request se trata como anónima.
El middleware authorizeRoles(...) responde 401 si no hay usuario autenticado y 403 si el rol no está permitido.
POST /api/sessions/logout elimina la cookie.

# Endpoints

Prefijo base: /api


Sesiones

POST	/api/sessions/register	Registrar usuario	No
POST	/api/sessions/login	Login (genera JWT + cookie)	No
GET	/api/sessions/current	Usuario autenticado actual	user, organizer, admin
POST	/api/sessions/logout	Cerrar sesión	No

 Eventos

GET	/api/events	Listar eventos (con filtros y paginación)	Opcional*
GET	/api/events/:eid	Detalle de un evento	Opcional*
POST	/api/events	Crear evento	organizer, admin
PUT	/api/events/:eid	Actualizar evento	organizer, admin
PATCH	/api/events/:eid/status	Cambiar estado del evento	organizer, admin

 Tickets
Método	Ruta	Descripción	Auth
POST	/api/events/:eid/tickets	Reservar cupo en un evento	Autenticado
GET	/api/events/:eid/tickets	Tickets de un evento	organizer, admin
GET	/api/tickets/my-tickets	Mis tickets	Autenticado
PATCH	/api/tickets/:tid/cancel	Cancelar un ticket	Dueño / admin

# Flujo de inscripción a un evento
El usuario autenticado hace POST /api/events/:eid/tickets con { "quantity": 1 }.
El backend valida que el evento exista y esté publicado, que haya cupo (los tickets cancelados no cuentan) y que el usuario no tenga ya una reserva activa para ese evento.
Se crea el ticket (status: confirmed, reservationCode único) y se envía un email de confirmación con Nodemailer.
El usuario consulta sus tickets en GET /api/tickets/my-tickets.
Al cancelar (PATCH /api/tickets/:tid/cancel) el ticket cambia a cancelled y se registra cancelledAt; no se elimina, y el cupo queda libre.

# Modelos

User: first_name, last_name, email (único), password, role (user | organizer | admin).

Event: title, description, category, date, location, capacity, price, status (draft | published | cancelled | finished), organizer (ref. a User).

Ticket: event, user, quantity, reservationCode (único), status (confirmed | cancelled), cancelledAt. Un usuario solo puede tener una reserva confirmed por evento.

# Cómo probarlo (Postman + MongoDB Compass)
Configurá .env con tu MONGO_URL y levantá el server con npm run dev.
Registrá usuarios con POST /api/sessions/register.
Para probar otros roles, cambiá el campo role desde Compass o mongosh:
js
db.users.updateOne(
  { email: "organizador@mail.com" },
  { $set: { role: "organizer" } }
)
Hacé login con POST /api/sessions/login. Postman guarda la cookie currentUser y la reenvía automáticamente.
Creá un evento con POST /api/events (como organizer o admin) y reservá con POST /api/events/{eventId}/tickets.
Verificá en Compass las colecciones users, events y tickets.