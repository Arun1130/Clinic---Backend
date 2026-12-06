# Clinic Patient & Doctor Slot Booking API

A RESTful backend built with **Node.js (ES6)**, **Express.js**, **Sequelize**, and **MySQL** for patient authentication and concurrency-safe doctor appointment slot management.

---

## Tech Stack

- **Runtime:** Node.js (ES Modules / `"type": "module"`)
- **Framework:** Express.js
- **ORM & Database:** Sequelize + MySQL (`mysql2`)
- **Auth & Security:** `jsonwebtoken`, `bcryptjs`
- **Dev & Config:** `nodemon`, `dotenv`

---

## Project Structure

```text
clinic/
├── .env
├── package.json
├── README.md
└── src/
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── authController.js
    │   └── slotController.js
    ├── middleware/
    │   └── authMiddleware.js
    ├── models/
    │   ├── DoctorSlot.js
    │   ├── Patient.js
    │   └── index.js
    ├── routes/
    │   ├── authRoutes.js
    │   └── slotRoutes.js
    ├── seed/
    │   └── seedSlots.js
    └── server.js
```

---

## Setup & Run

1. **Install dependencies**
   ```bash
   npm install
   npm install --save-dev nodemon
   ```

2. **Configure `.env`**
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=clinic_db
   JWT_SECRET=change_this_to_a_strong_secret_key
   JWT_EXPIRES_IN=7d
   ```

3. **Create the MySQL database**
   ```sql
   CREATE DATABASE IF NOT EXISTS clinic_db;
   ```
   Tables (`patients` and `doctor_slots`) are created automatically via `sequelize.sync()` on startup.

4. **Seed doctor slots (CLI only, no API)**
   ```bash
   node src/seed/seedSlots.js
   ```

5. **Start the server**
   ```bash
   npm run dev   # with nodemon
   npm start     # production
   ```

---

## Database Schema

### `patients`
- `id`: `INTEGER` (PK, Auto Increment)
- `full_name`: `VARCHAR(120)`, Not Null
- `email`: `VARCHAR(160)`, Not Null, Unique
- `phone`: `VARCHAR(20)`, Nullable
- `date_of_birth`: `DATEONLY`, Nullable
- `password_hash`: `VARCHAR(255)`, Not Null
- `created_at`, `updated_at`: `TIMESTAMP`

### `doctor_slots`
- `id`: `INTEGER` (PK, Auto Increment)
- `doctor_name`: `VARCHAR(120)`, Not Null
- `specialization`: `VARCHAR(100)`, Not Null
- `slot_date`: `DATEONLY`, Not Null
- `start_time`: `VARCHAR(10)`, Not Null
- `end_time`: `VARCHAR(10)`, Not Null
- `status`: `ENUM('available', 'pending', 'booked')`, Default `'available'`
- `patient_id`: `INTEGER` (FK -> `patients.id`, Nullable)
- `created_at`, `updated_at`: `TIMESTAMP`
- Unique index on `(doctor_name, slot_date, start_time)` to prevent duplicate slot definitions.

---

## Duplicate-Preventing Slot Booking Flow

When two or more patients try to book the same slot (`POST /api/slots/:id/book`) at the same time:

1. **Start Transaction:** `bookSlot` opens a Sequelize transaction with `Transaction.ISOLATION_LEVELS.READ_COMMITTED`.
2. **Acquire Row Lock (`SELECT ... FOR UPDATE`):** It fetches the slot with `lock: transaction.LOCK.UPDATE`. MySQL locks that row until the active transaction commits or rolls back.
3. **Wait & Re-check State:** If Patient A and Patient B hit the endpoint concurrently, Patient B's query blocks until Patient A commits. Once Patient A commits (`status = 'booked'`, `patientId = patientA`), Patient B reads the updated row.
4. **Reject Duplicate Booking (`409 Conflict`):** Patient B sees `slot.status !== "available"` or `slot.patientId !== null`, rolls back the transaction, and receives HTTP `409` ("This slot is already booked or pending and cannot be reserved.").
5. **Commit or Rollback:** Only a valid `available` slot is updated to `status = "booked"` and `patientId = req.patient.sub` before `transaction.commit()`. Any error triggers `transaction.rollback()`.

---

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Check server and DB connection |
| `POST` | `/api/patients/auth/signup` | Public | Register a patient and return JWT |
| `POST` | `/api/patients/auth/login` | Public | Login patient and return JWT |
| `GET` | `/api/patients/auth/me` | JWT | Get authenticated patient profile |
| `GET` | `/api/slots` | Public | List slots (`?status=available` or `?status=pending`; defaults to both) |
| `GET` | `/api/slots/my-bookings` | JWT | Get slots booked by the logged-in patient |
| `POST` | `/api/slots/:id/book` | JWT | Book an available slot with row-level transaction lock |
| `POST` | `/api/slots/:id/cancel` | JWT | Cancel a slot booked by the logged-in patient |
| `POST` | `/api/slots/cancel-all` | Public | Reset all booked/pending slots back to `available` |
| `DELETE` | `/api/slots/:id` | JWT | Delete a slot by ID |

---

## Example `curl` Requests

```bash
# Signup
curl -X POST http://localhost:5000/api/patients/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Karthik R","email":"karthik@example.com","password":"Password@123","phone":"9876543210","dateOfBirth":"1995-04-12"}'

# Login
curl -X POST http://localhost:5000/api/patients/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"karthik@example.com","password":"Password@123"}'

# List available or pending slots
curl -X GET "http://localhost:5000/api/slots?status=available"
curl -X GET "http://localhost:5000/api/slots?status=pending"

# Book slot #1
curl -X POST http://localhost:5000/api/slots/1/book \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"

# Get my booked slots
curl -X GET http://localhost:5000/api/slots/my-bookings \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"

# Cancel my booked slot #1
curl -X POST http://localhost:5000/api/slots/1/cancel \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"

# Cancel all slots (public)
curl -X POST http://localhost:5000/api/slots/cancel-all

# Remove slot #1
curl -X DELETE http://localhost:5000/api/slots/1 \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```