import express from "express";
import { register, login, me, updateUser, deleteUser, getUsers } from "../controllers/auth.controller.js";
import validateToken from "../middlewares/auth.middleware.js";

const userRouter = express.Router();

// Register & Login
userRouter.post("/register", register);
userRouter.post("/login", login);

// Current user
userRouter.get("/me", validateToken, me);

// User CRUD
userRouter.get("/users", getUsers);           // list all users
userRouter.put("/users/:id", updateUser);     // update user
userRouter.delete("/users/:id", deleteUser);  // delete user

export default userRouter;
