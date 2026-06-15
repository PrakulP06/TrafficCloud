import Traffic from "../models/Traffic.js";

export const createTraffic = async (
  req,
  res
) => {
  try {
    // CREATE TRAFFIC UPDATE

    const traffic = await Traffic.create({
      ...req.body,
      createdBy: req.user.id,
    });

    // POPULATE USER DETAILS

    const populatedTraffic =
      await Traffic.findById(traffic._id)
        .populate("createdBy", "name role");

    // SOCKET.IO REAL-TIME EVENT

    const io = req.app.get("io");

    io.emit(
      "newTraffic",
      populatedTraffic
    );

    // RESPONSE

    res.status(201).json(
      populatedTraffic
    );
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getTraffic = async (
  req,
  res
) => {
  try {
    const traffic = await Traffic.find()
      .populate("createdBy", "name role")
      .sort({ createdAt: -1 });

    res.json(traffic);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const deleteTraffic = async (
  req,
  res
) => {
  try {
    await Traffic.findByIdAndDelete(
      req.params.id
    );

    res.json({
      message: "Traffic update deleted",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};