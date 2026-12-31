const ScheduledMessage = require("../models/ScheduledMessage");

const startScheduler = () => {
  console.log("Message scheduler started");

  setInterval(async () => {
    try {
      const now = new Date();

      const messages = await ScheduledMessage.find({
        status: "scheduled",
        scheduledAt: {
          $lte: now,
        },
      });

      for (const message of messages) {
        console.log(
          `[Scheduler] Processing message: ${message.message}`
        );

        await ScheduledMessage.updateOne(
          { _id: message._id, status: "scheduled" },
          { $set: { status: "completed" } }
        );

        console.log(
          `[Scheduler] Message completed: ${message._id}`
        );
      }
    } catch (error) {
      console.error(
        "[Scheduler] Error:",
        error.message
      );
    }
  }, 1000);
};

module.exports = {
  startScheduler,
};