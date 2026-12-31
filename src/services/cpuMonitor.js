const pidusage = require("pidusage");

const CPU_THRESHOLD = 70;
const CHECK_INTERVAL = 5000;

const startCpuMonitor = () => {
  console.log("CPU monitor started");
  console.log(`CPU threshold: ${CPU_THRESHOLD}%`);

  setInterval(async () => {
    try {
      const stats = await pidusage(process.pid);
      const cpuUsage = stats.cpu;

      console.log(
        `[CPU Monitor] CPU usage: ${cpuUsage.toFixed(2)}%`
      );

      if (cpuUsage >= CPU_THRESHOLD) {
        console.log(
          `[CPU Monitor] CPU usage exceeded ${CPU_THRESHOLD}%. Restarting server...`
        );
        await pidusage.clear();
        process.exit(1);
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