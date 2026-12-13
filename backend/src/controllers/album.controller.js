import mongoose from "mongoose";
import { Album } from "../models/album.model.js";

export const getAllAlbums = async (_req, res, next) => {
  try {
    const albums = await Album.find().sort({ createdAt: -1 });
    res.status(200).json(albums);
  } catch (error) {
    next(error);
  }
};

export const getAlbumById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const album = mongoose.isValidObjectId(id)
      ? await Album.findById(id).populate("songs")
      : null;
    if (!album) {
      return res.status(404).json({ message: `Album with id ${id} not found` });
    }
    res.status(200).json(album);
  } catch (error) {
    next(error);
  }
};
