# Setup and learning guide

Frontend: after the backend runs, open a second terminal, then `cd client`, `npm install`, `npm run dev`, and visit http://localhost:5173

## Backend

## Run it
1. Open the `server` folder in VS Code, then open a terminal.
2. `npm install`
3. Copy `.env.example` to `.env` and paste your MongoDB Atlas connection string.
   In Atlas, also create a database user and add your IP address under Network Access.
4. `npm run dev` (you should see "MongoDB connected")
5. Open http://localhost:5000/api/applications (an empty list `[]` is correct)
6. `npm test` (the first run downloads a temporary MongoDB, so it takes a while)

## How a request travels
server.js -> app.js -> routes -> controller -> model -> MongoDB
Errors go to middleware/errorHandler.js.

## Read the files in this order
1. src/models/Application.js  (what one record looks like)
2. src/routes/applications.js (which URL calls which function)
3. src/controllers/applicationController.js (what each function does)
4. src/middleware/errorHandler.js, src/app.js, src/server.js
5. tests/applications.test.js

## Practise with Code0 (note what really happens each time)
1. Ask it to explain the controller. Check one claim yourself by trying the API.
2. Ask it to add `?sort=deadline` to the list API. Read the change before accepting.
3. Ask it to write a test for that sort. Run `npm test`.

For each, write down: your prompt, what it produced, what you checked or fixed, the result.
