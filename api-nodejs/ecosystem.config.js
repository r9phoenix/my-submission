module.exports = {
    apps: [
      {
        name: 'api-nodejs',
        script: './dist/server.js',
        cwd: __dirname,
        instances: 1,
        exec_mode: 'fork',
        env: {
          NODE_ENV: 'production',
          PORT: 3001,
        },
        error_file: './logs/error.log',
        out_file: './logs/out.log',
        log_date_format: 'YYYY-MM-DD HH:mm:ss',
        merge_logs: true,
        max_restarts: 10,
        min_uptime: '10s',
      },
    ],
  };