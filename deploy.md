# Ridormi Admin — Deployment Guide

## Server Details

| Detail | Value |
|--------|-------|
| **Server IP** | `159.65.60.236` |
| **SSH Key** | `~/.ssh/ridormi` |
| **SSH User** | `root` |
| **Remote Directory** | `/var/www/admin.ridormi.com/` |
| **PM2 Process** | `ridormi-admin` |
| **Port** | `3028` |
| **Node Version** | `v20.20.0` |
| **URL** | `https://admin.ridormi.com` |

## Environment Variables (Baked at Build Time)

`NEXT_PUBLIC_*` variables are embedded into the JavaScript bundle during `npm run build`. Changing them on the server has **no effect** — you must rebuild locally and redeploy.

| File | Purpose |
|------|---------|
| `.env.local` | Local dev + build-time variables |
| `.env.production` | Production build-time variables |
| Server `env.local` | Runtime server-side variables (not `.env.local`) |

Current production API URL:
```
NEXT_PUBLIC_API_BASE_URL=https://api.ridormi.com/admin/api/v1
```

## Deployment Steps

### Step 1 — Build Locally

```bash
npm run build
```

This creates the standalone output in `.next/standalone/`, static assets in `.next/static/`, and uses the `public/` folder.

Verify the build succeeds with no errors before proceeding.

### Step 2 — Stop PM2 and Clean Old Build on Server

```bash
ssh -i ~/.ssh/ridormi root@159.65.60.236 \
  "cd /var/www/admin.ridormi.com && pm2 stop ridormi-admin && rm -rf .next node_modules server.js package.json package-lock.json"
```

> **Do NOT delete** `ecosystem.config.js` or `env.local` — these are server-only configs.

### Step 3 — Deploy via tar+ssh Pipe

Run all three commands **in parallel** (separate terminal tabs or background them):

**Standalone build** (includes server.js, node_modules, etc.):
```bash
tar czf - -C .next/standalone . | ssh -i ~/.ssh/ridormi \
  -o ConnectTimeout=10 \
  -o ServerAliveInterval=15 \
  -o ServerAliveCountMax=3 \
  root@159.65.60.236 "tar xzf - -C /var/www/admin.ridormi.com"
```

**Static assets** (.next/static — JS/CSS chunks):
```bash
tar czf - -C .next/static . | ssh -i ~/.ssh/ridormi \
  -o ConnectTimeout=10 \
  -o ServerAliveInterval=15 \
  -o ServerAliveCountMax=3 \
  root@159.65.60.236 "mkdir -p /var/www/admin.ridormi.com/.next/static && tar xzf - -C /var/www/admin.ridormi.com/.next/static"
```

**Public folder** (images, fonts, favicons):
```bash
tar czf - -C public . | ssh -i ~/.ssh/ridormi \
  -o ConnectTimeout=10 \
  -o ServerAliveInterval=15 \
  -o ServerAliveCountMax=3 \
  root@159.65.60.236 "mkdir -p /var/www/admin.ridormi.com/public && tar xzf - -C /var/www/admin.ridormi.com/public"
```

Wait for all three to finish before proceeding.

### Step 4 — Restart PM2

```bash
ssh -i ~/.ssh/ridormi root@159.65.60.236 \
  "cd /var/www/admin.ridormi.com && pm2 restart ridormi-admin"
```

### Step 5 — Verify

Check PM2 status and logs:
```bash
ssh -i ~/.ssh/ridormi root@159.65.60.236 "pm2 list && pm2 logs ridormi-admin --lines 15 --nostream"
```

You should see:
- Status: **online**
- `Next.js 15.x.x` starting on `http://localhost:3028`
- `Ready in XXXms`
- No error logs

Then open https://admin.ridormi.com in a browser and hard refresh (Cmd+Shift+R) to confirm.

## Why tar+ssh Instead of rsync

rsync transfers files one-by-one with per-file checksum negotiation, which frequently hangs on large Next.js builds (thousands of small files in `node_modules`).

The tar+ssh pipe approach:
- Compresses everything into a **single stream**
- Uses **one SSH connection** per transfer
- No per-file negotiation overhead
- SSH keepalive flags (`ServerAliveInterval`, `ServerAliveCountMax`) prevent stale connections

## Claude Code Notes

When deploying via Claude Code:
- All 3 tar+ssh commands in Step 3 MUST use `run_in_background: true` in the Bash tool
- Run all 3 uploads in parallel, then restart PM2 after all complete
- Use the SSH MCP tool for PM2 commands (stop, restart, logs)

## Troubleshooting

| Issue | Solution |
|-------|----------|
| API calls hitting wrong URL | `NEXT_PUBLIC_*` vars are baked at build time — rebuild locally and redeploy |
| PM2 won't restart | `pm2 delete ridormi-admin && cd /var/www/admin.ridormi.com && pm2 start ecosystem.config.js` |
| Transfer hangs | Ensure SSH keepalive flags are included; check network connectivity |
| 502 Bad Gateway | Check PM2 logs: `pm2 logs ridormi-admin --lines 30 --nostream` |
| Old content after deploy | Hard refresh browser (Cmd+Shift+R) to clear cached static assets |
| Check what's on server | `ls -la /var/www/admin.ridormi.com/` and `cat /var/www/admin.ridormi.com/env.local` |

## Server Config Files (Do Not Deploy — Server Only)

**ecosystem.config.js:**
```js
module.exports = {
  apps: [{
    name: 'ridormi-admin',
    cwd: '/var/www/admin.ridormi.com',
    script: 'server.js',
    instances: 1,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3028
    },
    error_file: '/var/log/pm2/ridormi-admin.error.log',
    out_file: '/var/log/pm2/ridormi-admin.out.log',
    log_file: '/var/log/pm2/ridormi-admin.log',
    time: true,
    max_restarts: 10,
    min_uptime: '10s',
    max_memory_restart: '500M'
  }]
}
```

**env.local:**
```
NEXT_PUBLIC_API_BASE_URL=https://api.ridormi.com/admin/api/v1
```
