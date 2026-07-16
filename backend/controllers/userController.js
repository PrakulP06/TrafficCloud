import User from "../models/User.js";

/* GET ALL USERS */

export const getUsers = async (req, res) => {
  try {

    const users = await User.find().select("-password");

    res.json(users);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }
};

/* CHANGE ROLE */

export const updateUserRole = async (req, res) => {

  try {

    const { role } = req.body;

    // Backend Validation for role
    const roles = ["admin", "authority", "public"];
    if (!roles.includes(role)) {
      return res.status(400).json({
        message: "Invalid role provided",
      });
    }

    const user = await User.findByIdAndUpdate(

      req.params.id,

      { role },

      { new: true }

    ).select("-password");

    if (!user) {

      return res.status(404).json({
        message: "User not found",
      });

    }

    res.json(user);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};

/* DELETE USER */

export const deleteUser = async (req, res) => {

  try {

    await User.findByIdAndDelete(req.params.id);

    res.json({
      message: "User deleted",
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};