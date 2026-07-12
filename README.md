
## 1. Running the API (`api-nodejs/`)

1. Start the API :

cd api-nodejs
npm install          # first time only
npm run build
pm2 start ecosystem.config.js

2. Generate a JWT to use as your test token :

node generate-test-token.js  (Copy the printed token — you'll need it for both curl testing and the dashboard)

3. Confirm the API is actually up :

curl.exe http://localhost:3001/health  (Should return {"status":"ok"})

4. Set up the dashboard's env.local it is only needed once, or when the token expires (exp date is 1hr):
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_API_TOKEN=(paste the token here) 

5. Start the dashboard :
npm run dev (and go to the browser)

If you're running the API without PM2 just skip the pm2 start ecosystem.config.js 






**Restart only the API process** (not every process PM2 manages):
bash
pm2 restart api-nodejs

Never use(PM2 restart all) in an environment where other unrelated processes might be running under PM2 — it would restart those too.


### If the process is restart-looping

In order, here's what I'd check:

1. pm2 logs api-nodejs --lines 50 --nostream , the actual error is almost always here. Common causes I hit while building this:
   - check if any leftover (npm run dev) running as it will occupy the port needed 
   - Missing or malformed .env — e.g. JWT-secret undefined causes auth middleware to fail every request, though this wouldn't crash the process itself, just 500 every request
  
2. pm2 describe api-nodejs — check exec cwd matches the actual project folder (matters if .env is being read relative to the wrong direcContory) and check the restart count
3. Confirm the build actually succeeded — npm run build then manually verify dist/server.js exists before assuming PM2 is the problem.

4. ecosystem.config.js's max_restarts / min_uptime — I set max_restarts: 10 and min_uptime: '10s', so PM2 itself gives up after 10 rapid failures and marks the process errored rather than looping forever. If you see status errored, that cap has already been hit.


## 2. Running the Dashboard (`dashboard-nextjs/`)

bash
cd dashboard-nextjs
npm install
cp .env.example .env.local
# edit .env.local: set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_API_TOKEN
npm run dev


Visit `http://localhost:3000`. Requires the API to be running (see above) since the dashboard fetches from it directly.

`NEXT_PUBLIC_API_TOKEN` needs a valid JWT signed with the API's `JWT_SECRET`. Generate one:
bash
cd api-nodejs
node generate-test-token.js

Copy the printed token into `dashboard-nextjs/.env.local`. Note: the test token is short-lived (`expiresIn: '1h'`) — if the dashboard starts showing "session expired," regenerate it and restart the dev server (env vars aren't hot-reloaded in Next.js).

For a production build:
bash
npm run build
npm start



## 3. Testing the API endpoints (curl examples)

Generate a token first then:

bash
# Health check — no auth required
curl http://localhost:3001/health

# No token — expect 401
curl http://localhost:3001/api/products

# List all products
curl http://localhost:3001/api/products \
  -H "Authorization: Bearer <TOKEN>"

# Get one product
curl http://localhost:3001/api/products/1 \
  -H "Authorization: Bearer <TOKEN>"

# Get a non-existent product — expect 404
curl http://localhost:3001/api/products/999 \
  -H "Authorization: Bearer <TOKEN>"

# Create a product — expect 201
curl -X POST http://localhost:3001/api/products \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Item","description":"A test product","price":9.99,"status":"active"}'

# Create with invalid data — expect 400 with validation details
curl -X POST http://localhost:3001/api/products \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Bad Item","description":"test","price":-5,"status":"active"}'

# Update status — expect 200
curl -X PUT http://localhost:3001/api/products/1/status \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"status":"inactive"}'




## 4. Assumptions

- **In-memory data store, not a real database.** The `Product` model holds data in a plain array that resets on every server restart. This was a deliberate scope decision to keep focus on the required layering (Route → Controller → Service → Model), auth, and validation rather than database setup. A real deployment would swap the model layer for a proper DB client — nothing above the model layer would need to change.
- **Dashboard auth (Clerk) and API auth (JWT) are intentionally separate.** Clerk gates who can view the dashboard page itself. The dashboard's calls to the API use a separate, statically-configured JWT (`NEXT_PUBLIC_API_TOKEN`), not a token derived from the Clerk session. In a production system, I'd instead have a backend step mint a short-lived API-scoped token after verifying the Clerk session server-side, so the API never has to trust a client-supplied static secret.




## 5. Security notes

-JWT auth is verified on every product route before the request reaches a controller. Missing, malformed, or invalid tokens return 401 with no internal error detail leaked to the client. Passwords/tokens are never logged — the request logger only records method, path, status code, and duration.

-All input is validated with Zod before it reaches business logic, and errors never expose stack traces to the client — the centralized error handler always returns a generic message plus the right status code, while full details are logged server-side only.



## 6. Things improved beyond what was asked

1. Named error classes instead of generic errors — NotFoundError and ValidationError in the API's service layer (and UnauthorizedError/ForbiddenError/ApiError/ValidationError in the dashboard's api.ts) let each layer map errors to the correct HTTP status or UI message via instanceof checks, rather than string-matching error messages, which is fragile and breaks silently if a message is ever reworded.

2. *PM2 restart-loop protection configured explicitly — max_restarts: 10 and min_uptime: '10s' in ecosystem.config.js ensure a crashing process gets marked errored and stops retrying, instead of looping indefinitely and spamming logs.

3. Added clerk sign up sign in page before accessing the products in the front end it doesnt affect what products we are accessing (usually every acc signed in would access their personal product list so it needs to connect to the database but not the case here since it is just simple assesment ).




