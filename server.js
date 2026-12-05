const express = require("express");
const path = require("path");
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

let monitor = { username: null, running: false, lastChecked: null, lastHttp: null,
  state: "Not monitoring", startedAt: null, recoveredAt: null, note: "No username added yet." };

async function checkProfile(username) {
  const url = `https://www.instagram.com/${encodeURIComponent(username)}/`;
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; PublicAvailabilityChecker/1.0)" },
      redirect: "follow",
      signal: AbortSignal.timeout(12000)
    });
    return { code: response.status, ok: response.status === 200 };
  } catch (e) {
    return { code: null, ok: false, error: "Could not check right now (network/rate limit)." };
  }
}

async function tick() {
  if (!monitor.running || !monitor.username) return;
  const result = await checkProfile(monitor.username);
  monitor.lastChecked = new Date().toISOString();
  monitor.lastHttp = result.code;
  if (result.ok) {
    monitor.state = "Profile page is reachable";
    monitor.note = "This does NOT confirm an account appeal/recovery. It only means the public profile URL returned HTTP 200.";
    if (!monitor.recoveredAt) monitor.recoveredAt = monitor.lastChecked;
  } else {
    monitor.state = "Not confirmed reachable";
    monitor.note = result.error || `The profile URL returned HTTP ${result.code}. This may be temporary, blocked, rate-limited, or unavailable.`;
  }
}
setInterval(tick, 120000);

app.get("/api/status", (req, res) => res.json(monitor));
app.post("/api/start", async (req, res) => {
  const username = String(req.body.username || "").trim().replace(/^@/, "");
  if (!/^[A-Za-z0-9._]{1,30}$/.test(username)) return res.status(400).json({ error: "Enter a valid Instagram username." });
  monitor = { username, running: true, lastChecked: null, lastHttp: null,
    state: "Checking…", startedAt: new Date().toISOString(), recoveredAt: null,
    note: "Public profile availability only; this cannot read Instagram's internal suspension or appeal status." };
  await tick();
  res.json(monitor);
});
app.post("/api/stop", (req, res) => {
  monitor.running = false;
  monitor.state = "Monitoring stopped";
  monitor.note = "Monitoring has been stopped.";
  res.json(monitor);
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Dashboard running on port ${port}`));
