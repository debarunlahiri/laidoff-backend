const path = require("node:path");
const currentDirectory = path.resolve(__dirname, "../../..", "current");

module.exports = {
  apps: [
    {
      name: "laidoff-backend",
      cwd: currentDirectory,
      script: path.join(currentDirectory, "src/server.js"),
      node_args: "--env-file=.env",
      instances: 1,
      exec_mode: "fork",
      watch: false,
      kill_timeout: 20000,
      restart_delay: 3000,
      time: true,
      env: {
        NODE_ENV: "production",
        AUTO_MIGRATE: "false",
      },
    },
  ],
};
