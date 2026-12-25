module.exports = {
  apps: [{
    name: 'elevate-website',
    cwd: '/var/www/elevate-website',
    script: 'server.js',
    instances: 1,
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '/var/log/pm2/elevate-website.error.log',
    out_file: '/var/log/pm2/elevate-website.out.log',
    log_file: '/var/log/pm2/elevate-website.log',
    time: true,
    // Auto-restart configuration
    max_restarts: 10,
    min_uptime: '10s',
    // Memory management
    max_memory_restart: '500M'
  }]
}
