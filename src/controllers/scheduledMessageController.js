const ScheduledMessage = require("../models/ScheduledMessage");

const createScheduledMessage = async (req, res) => {
  try {
    const { message, day, time } = req.body;

    if (!message || !day || !time) {
      return res.status(400).json({
        success: false,
        message: "message, day and time are required",
      });
    }

    const timeWithSeconds = /^\d{2}:\d{2}:\d{2}$/.test(time)
      ? time
      : /^\d{2}:\d{2}$/.test(time)
        ? `${time}:00`
        : null;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !timeWithSeconds) {
      return res.status(400).json({
        success: false,
        message: "day must use YYYY-MM-DD and time must use HH:mm or HH:mm:ss",
      });
    }

    const scheduledAt = new Date(`${day}T${timeWithSeconds}`);

    if (Number.isNaN(scheduledAt.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid day or time format",
      });
    }

    const [year, month, date] = day.split("-").map(Number);
    if (
      scheduledAt.getFullYear() !== year ||
      scheduledAt.getMonth() + 1 !== month ||
      scheduledAt.getDate() !== date
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid calendar day",
      });
    }

    const scheduledMessage = await ScheduledMessage.create({
      message,
      scheduledAt,
    });

    return res.status(201).json({
      success: true,
      message: "Message scheduled successfully",
      data: scheduledMessage,
    });
  } catch (error) {
    console.error("Schedule message error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to schedule message",
      error: error.message,
    });
  }
};

const getScheduledMessage = async (req, res) => {
  try {
    const { id } = req.params;

    const scheduledMessage = await ScheduledMessage.findById(id);

    if (!scheduledMessage) {
      return res.status(404).json({
        success: false,
        message: "Scheduled message not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: scheduledMessage,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to get scheduled message",
      error: error.message,
    });
  }
};

module.exports = {
  createScheduledMessage,
  getScheduledMessage,
};
