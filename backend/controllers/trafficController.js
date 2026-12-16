import Traffic from "../models/Traffic.js";

const SEVERITIES = ["low", "medium", "high"];
const STATUSES = ["normal", "slow", "blocked"];
const INCIDENT_TYPES = [
  "accident",
  "roadblock",
  "congestion",
  "diversion",
  "construction",
  "signal_failure",
];

const TRAFFIC_UPDATE_FIELDS = [
  "title",
  "description",
  "incidentType",
  "severity",
  "status",
  "location",
];

export const pickTrafficUpdateFields = (body) =>
  Object.fromEntries(
    TRAFFIC_UPDATE_FIELDS
      .filter((field) => Object.prototype.hasOwnProperty.call(body, field))
      .map((field) => [field, body[field]])
  );

const validateTrafficFields = (body) => {
  if (body.title !== undefined && (typeof body.title !== "string" || !body.title.trim())) {
    return "Title is required";
  }
  if (body.description !== undefined && (typeof body.description !== "string" || !body.description.trim())) {
    return "Description is required";
  }
  if (body.severity !== undefined && !SEVERITIES.includes(body.severity)) {
    return "Invalid severity";
  }
  if (body.status !== undefined && !STATUSES.includes(body.status)) {
    return "Invalid traffic status";
  }
  if (body.incidentType !== undefined && !INCIDENT_TYPES.includes(body.incidentType)) {
    return "Invalid incident type";
  }
  if (
    body.location !== undefined &&
    body.location !== null &&
    (typeof body.location !== "object" ||
      typeof body.location.lat !== "number" ||
      typeof body.location.lng !== "number" ||
      !Number.isFinite(body.location.lat) ||
      !Number.isFinite(body.location.lng) ||
      body.location.lat < -90 ||
      body.location.lat > 90 ||
      body.location.lng < -180 ||
      body.location.lng > 180)
  ) {
    return "Invalid location";
  }
  return null;
};

/* CREATE */
export const createTraffic = async (req, res) => {
  try {
    if (
      typeof req.body.title !== "string" ||
      !req.body.title.trim() ||
      typeof req.body.description !== "string" ||
      !req.body.description.trim()
    ) {
      return res.status(400).json({ message: "Title and description are required" });
    }

    const trafficFields = pickTrafficUpdateFields(req.body);
    const validationError = validateTrafficFields(trafficFields);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const traffic = await Traffic.create({
      ...trafficFields,
      title: trafficFields.title.trim(),
      description: trafficFields.description.trim(),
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
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const filter = {};

    if (req.query.severity) filter.severity = req.query.severity;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.incidentType) filter.incidentType = req.query.incidentType;
    if (req.query.resolved !== undefined) {
      if (!["true", "false"].includes(req.query.resolved)) {
        return res.status(400).json({ message: "Invalid resolved filter" });
      }
      filter.resolved = req.query.resolved === "true";
    }

    if (req.query.severity && !SEVERITIES.includes(req.query.severity)) {
      return res.status(400).json({ message: "Invalid severity" });
    }
    if (req.query.status && !STATUSES.includes(req.query.status)) {
      return res.status(400).json({ message: "Invalid traffic status" });
    }
    if (req.query.incidentType && !INCIDENT_TYPES.includes(req.query.incidentType)) {
      return res.status(400).json({ message: "Invalid incident type" });
    }

    const [traffic, total] = await Promise.all([
      Traffic.find(filter)
      .populate("createdBy", "name role")
      .populate("resolvedBy", "name role")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
      Traffic.countDocuments(filter),
    ]);

    res.json({
      data: traffic,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* UPDATE */
export const updateTraffic = async (req, res) => {
  try {
    const updates = pickTrafficUpdateFields(req.body);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No editable traffic fields provided" });
    }

    const validationError = validateTrafficFields(updates);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    if (typeof updates.title === "string") updates.title = updates.title.trim();
    if (typeof updates.description === "string") updates.description = updates.description.trim();

    const traffic = await Traffic.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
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
    const traffic = await Traffic.findByIdAndDelete(req.params.id);
    if (!traffic) {
      return res.status(404).json({ message: "Traffic update not found" });
    }
    const io = req.app.get("io");
    io.emit("trafficDeleted", req.params.id);

    res.json({ message: "Traffic update deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};