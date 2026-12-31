const os = require("os");
const pidusage = require("pidusage");

const CPU_THRESHOLD = 70;
const CHECK_INTERVAL = 5000;
const MAX_HIGH_CPU_CHECKS = 3;
const LOGICAL_CPU_COUNT = Math.max(os.cpus().length, 1);

let highCpuCount = 0;

const startCpuMonitor = () => {
  console.log("CPU monitor started");
  console.log(`CPU threshold: ${CPU_THRESHOLD}%`);

  setInterval(async () => {
    try {
      const stats = await pidusage(process.pid);
      const cpuUsage = stats.cpu / LOGICAL_CPU_COUNT;

      console.log(
        `[CPU Monitor] CPU usage: ${cpuUsage.toFixed(2)}% (${stats.cpu.toFixed(2)}% of one logical CPU)`
      );

      if (cpuUsage >= CPU_THRESHOLD) {
        highCpuCount++;

        console.log(
          `[CPU Monitor] High CPU detected: ${highCpuCount}/${MAX_HIGH_CPU_CHECKS} checks`
        );

        if (highCpuCount >= MAX_HIGH_CPU_CHECKS) {
          console.log(
            `[CPU Monitor] CPU usage remained above ${CPU_THRESHOLD}%. Restarting server...`
          );
          await pidusage.clear();
          process.exit(1);
        }
      } else {
        highCpuCount = 0;
      }
    } catch (error) {
      console.error(
        "[CPU Monitor] Error:",
        error.message
      );
    }
  }, CHECK_INTERVAL);
};

module.exports = {
  startCpuMonitor,
};