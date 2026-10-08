# AuthenticationFlow

This is an authentication application designed to demonstrate how authentication systems work from end to end. It includes user registration, password hashing, login, JWT authentication, protected routes, logout, and password recovery.

## Features

- User registration and login
- JWT-based authentication and protected routes
- Secure password hashing with bcrypt
- Password recovery and reset via email
- Input validation and rate limiting
- Automated authentication tests

## Tech Stack

- JavaScript
- React
- Node.js / Express
- PostgreSQL
- JWT
- bcrypt
- Nodemailer
- Vitest / Supertest

## Getting Started

**1. Clone the repository:**
```bash
git clone https://github.com/<your-username>/authenticationflow.git
```
**2. Navigate into the project folder:**
```bash
cd authenticationflow
```
**3. Install backend dependencies:**
```bash
cd backend
npm install
```
**4. Install frontend dependencies:**
```bash
cd ../frontend
npm install
```
**5. Create the database:**   
```bash
createdb authenticationflow
```
**6. Run the schema:**  
```bash
psql authenticationflow < backend/src/db/schema.sql
```
**7. Configure environment variables:**  
Create a ```.env``` file inside ```backend/```.   
Example:
```bash
PORT=5000    
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/authenticationflow    
JWT_SECRET=your_jwt_secret 
SMTP_HOST=your_smtp_host
SMTP_USER=your_smtp_username
SMTP_PASSWORD=your_smtp_password 
FRONTEND_URL=http://localhost:5173
```
Replace the placeholder values with your own configuration.

**8. Start the Backend:**   
From ```backend/```:
```bash
npm run dev
```
**9. Start the Frontend:**   
From ```frontend/```:
```bash
npm run dev
```

## Running Tests

A separate PostgreSQL test database was used.   
Create the test database:
```bash
createdb authenticationflow_test
```
Then run the schema:
```bash
psql authenticationflow_test < src/db/schema.sql
```
Run the tests from the ```backend``` directory:
```bash
npm test
```



