import Traffic from "../models/Traffic.js";

/* CREATE */
export const createTraffic = async (req, res) => {
  try {
    // Backend Validation
    if (!req.body.title?.trim() || !req.body.description?.trim()) {
      return res.status(400).json({ message: "Title and description are required" });
    }
    const severities = ["low", "medium", "high"];
    if (!severities.includes(req.body.severity)) {
      return res.status(400).json({ message: "Invalid severity" });
    }
    const statuses = ["normal", "slow", "blocked"];
    if (!statuses.includes(req.body.status)) {
      return res.status(400).json({ message: "Invalid traffic status" });
    }

    const traffic = await Traffic.create({
      ...req.body,
      createdBy: req.user.id,
    });

    const populatedTraffic = await Traffic.findById(traffic._id).populate("createdBy", "name role");
    const io = req.app.get("io");
    io.emit("newTraffic", populatedTraffic);

    res.status(201).json(populatedTraffic);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* GET */
export const getTraffic = async (req, res) => {
  try {
    const traffic = await Traffic.find()
      .populate("createdBy", "name role")
      .populate("resolvedBy", "name role")
      .sort({ createdAt: -1 });

    res.json(traffic);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* UPDATE */
export const updateTraffic = async (req, res) => {
  try {
    // Backend Validation
    if (req.body.severity) {
      const severities = ["low", "medium", "high"];
      if (!severities.includes(req.body.severity)) return res.status(400).json({ message: "Invalid severity" });
    }
    if (req.body.status) {
      const statuses = ["normal", "slow", "blocked"];
      if (!statuses.includes(req.body.status)) return res.status(400).json({ message: "Invalid traffic status" });
    }

    const traffic = await Traffic.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate("createdBy", "name role")
      .populate("resolvedBy", "name role");

    if (!traffic) {
      return res.status(404).json({ message: "Traffic update not found" });
    }

    const io = req.app.get("io");
    io.emit("trafficUpdated", traffic);

    res.json(traffic);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* RESOLVE INCIDENT */
export const resolveTraffic = async (req, res) => {
  try {
    const traffic = await Traffic.findById(req.params.id);

    if (!traffic) {
      return res.status(404).json({ message: "Incident not found" });
    }

    traffic.resolved = true;
    traffic.resolvedAt = new Date();
    traffic.resolvedBy = req.user.id;

    await traffic.save();

    const populatedTraffic = await Traffic.findById(traffic._id)
      .populate("createdBy", "name role")
      .populate("resolvedBy", "name role");

    const io = req.app.get("io");
    io.emit("trafficUpdated", populatedTraffic);

    res.json({ message: "Incident resolved", data: populatedTraffic });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* DELETE */
export const deleteTraffic = async (req, res) => {
  try {
    await Traffic.findByIdAndDelete(req.params.id);
    const io = req.app.get("io");
    io.emit("trafficDeleted", req.params.id);

    res.json({ message: "Traffic update deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};