import express from "express";

import {

getUsers,

updateUserRole,

deleteUser,

} from "../controllers/userController.js";

import authMiddleware from "../middleware/authMiddleware.js";

import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

/* GET USERS */

router.get(

"/",

authMiddleware,

roleMiddleware(["admin"]),

getUsers

);

/* UPDATE ROLE */

router.put(

"/:id/role",

authMiddleware,

roleMiddleware(["admin"]),

updateUserRole

);

/* DELETE USER */

router.delete(

"/:id",

authMiddleware,

roleMiddleware(["admin"]),

deleteUser

);

export default router;