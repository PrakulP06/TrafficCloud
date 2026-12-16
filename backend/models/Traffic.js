import mongoose from "mongoose";

const trafficSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    incidentType: {
      type: String,
      enum: [
        "accident",
        "roadblock",
        "congestion",
        "diversion",
        "construction",
        "signal_failure",
      ],
      default: "congestion",
    },

    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "low",
    },

    status: {
      type: String,
      enum: ["normal", "slow", "blocked"],
      default: "slow",
    },

    location: {
      lat: Number,
      lng: Number,
      address: String,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    resolved: {
      type: Boolean,
      default: false,
    },

    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    resolvedAt: {
      type: Date,
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);

trafficSchema.index({ createdAt: -1 });
trafficSchema.index({ resolved: 1, severity: 1, status: 1 });
trafficSchema.index({ incidentType: 1, createdAt: -1 });

const Traffic = mongoose.model("Traffic", trafficSchema);

export default Traffic;