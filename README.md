# Instagram Public Profile Monitor

## What it does
- A small website dashboard for one Instagram username at a time.
- Checks the public profile URL every 2 minutes while the Node server is running.
- Shows last check and HTTP response.

## Important limits
This cannot read Instagram's internal suspension, appeal, or recovery status. HTTP 200 only means the public profile URL responded successfully. Other responses can be caused by temporary blocks, rate limits, network problems, or an unavailable profile. This is a best-effort public URL check, not an official recovery detector.
No Instagram login, password, Gmail access, cookies, or session tokens are used.
The monitor state is kept in server memory and resets if the server restarts. A free host may sleep, so checks may pause.

## Run
Requires Node.js 18 or newer:
1. Install dependencies: `npm install`
2. Start: `npm start`
3. Open `http://localhost:3000`

## Deploy
Deploy this folder to a Node.js web host that supports a long-running web process. Set the start command to `npm start`. Check the host's current free-plan sleep and usage limits before deploying; continuous monitoring is not guaranteed on sleeping/free services.
