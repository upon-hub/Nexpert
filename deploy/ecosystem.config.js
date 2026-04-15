// PM2 Ecosystem Configuration for nexpert.co.nz

module.exports = {
  apps: [
    {
      name: 'nexpert-api',
      script: './api/dist/index.js',
      cwd: '/var/www/nexpert',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '500M',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      error_file: '/var/log/nexpert/api-error.log',
      out_file: '/var/log/nexpert/api-out.log',
      log_file: '/var/log/nexpert/api-combined.log',
      time: true,
    },
  ],

  deploy: {
    production: {
      user: 'deploy',
      host: 'YOUR_SERVER_IP',
      ref: 'origin/main',
      repo: 'git@github.com:YOUR_USERNAME/nexpert.git',
      path: '/var/www/nexpert',
      'pre-deploy-local': '',
      'post-deploy':
        'cd api && npm install && npm run build && pm2 reload ecosystem.config.js --env production',
      'pre-setup': '',
    },
  },
};
