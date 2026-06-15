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
  },
  {
    timestamps: true,
  }
);

const Traffic = mongoose.model(
  "Traffic",
  trafficSchema
);

export default Traffic;