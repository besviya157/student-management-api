# Student Management REST API

A REST API to register, retrieve, update and delete students, built with Node.js, Express.js and MySQL (Codomax Digital Solutions internship, Module 02, Week 3).

## Tech Stack

Node.js, Express.js, MySQL (mysql2), dotenv

## Setup

1. Install Node.js and MySQL
2. Clone this repo and run `npm install`
3. Create the database and table: run `schema.sql` in MySQL
4. Copy `.env.example` to `.env` and fill in your MySQL password
5. Start the server: `npm start`
6. Open `http://localhost:3000/health` to check the database connection

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /students | Register a student |
| GET | /students | Get all students (optional `?search=text`) |
| GET | /students/:id | Get one student |
| PUT | /students/:id | Update a student |
| DELETE | /students/:id | Delete a student |
| GET | /health | Check database connectivity |

## Sample Request Body (POST / PUT)

```json
{
  "name": "Asha Kumar",
  "email": "asha@mail.com",
  "phone": "9876543210",
  "course": "B.Sc Computer Science",
  "year": "2nd year"
}
```

## Validation

- name: at least 3 characters
- email: valid format, must be unique
- phone: 10 digits starting with 6-9
- course and year: required

## Testing

All endpoints were tested with Postman.

## Author

Besviya Agnes P
