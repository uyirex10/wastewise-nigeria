import { Router } from "express";
import { listPosts } from "../controllers/blogController.js";

export const blogRouter = Router();

blogRouter.get("/", listPosts);
