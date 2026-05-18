import slugify from "slugify";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listPosts = asyncHandler(async (req, res) => {
  const posts = await prisma.blogPost.findMany({
    where: req.query.admin ? {} : { published: true },
    orderBy: { createdAt: "desc" }
  });
  res.json({ posts });
});

export const createPost = asyncHandler(async (req, res) => {
  const slug = slugify(req.body.title, { lower: true, strict: true });
  const post = await prisma.blogPost.create({
    data: { ...req.body, slug, authorId: req.user.id }
  });
  res.status(201).json({ post });
});

export const updatePost = asyncHandler(async (req, res) => {
  const data = req.body.title
    ? { ...req.body, slug: slugify(req.body.title, { lower: true, strict: true }) }
    : req.body;
  const post = await prisma.blogPost.update({ where: { id: req.params.id }, data });
  res.json({ post });
});

export const deletePost = asyncHandler(async (req, res) => {
  await prisma.blogPost.delete({ where: { id: req.params.id } });
  res.sendStatus(204);
});
