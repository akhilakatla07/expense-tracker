# Expense Tracker - MERN Stack
![App Screenshot](screenshots/screenshots.png)
A full-stack personal finance app to track daily expenses, manage budget, and get smart AI insights.

## Features
- Add / Delete Expenses with Title, Amount, Category, Date
- Filter by Category and Search by Title
- Monthly Budget Tracker with Progress Bar
- Category-wise Spending Chart
- AI Insight - Top Spend Category, Budget Status
- Data persists in MongoDB (with File fallback for offline use)

## Technologies Used
- Frontend: React.js, Vite, CSS
- Backend: Node.js, Express.js
- Database: MongoDB Atlas (Mongoose)
- Tools: VS Code, Code0 AI Extension, Git, GitHub
## Architecture

Frontend (React) -> Backend API (Express + Node) -> Database (MongoDB Atlas)

- Client: React + Vite, form + list UI
- Server: Express routes, /api/expenses
- Database: MongoDB, Expense model (title, amount, category, date)

## Setup & Run
### Backend
```bash
cd server
npm install
node index.js
## AI Development Experience - Code0 Usage
1. Component Development: Used Code0 to generate Expense List & Chart components.
2. API Creation: Used Code0 to scaffold Express APIs.
3. Database Integration: Used Code0 to write Mongoose schema.
4. Debugging: Used Code0 to debug CORS and MongoDB timeout.
5. Refactoring: Used Code0 to refactor App.jsx to English UI.