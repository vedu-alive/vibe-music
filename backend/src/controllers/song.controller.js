import { Song } from "../models/song.model.js";

const SONG_FIELDS = {
  _id: 1,
  title: 1,
  artist: 1,
  imageUrl: 1,
  audioUrl: 1,
  duration: 1,
  albumId: 1,
  createdAt: 1,
};

export const getAllSongs = async (_req, res, next) => {
  try {
    //* newest songs first
    const songs = await Song.find().sort({ createdAt: -1 });
    res.status(200).json(songs);
  } catch (error) {
    next(error);
  }
};

const randomSongs = (size) => async (_req, res, next) => {
  try {
    const songs = await Song.aggregate([
      { $sample: { size } },
      { $project: SONG_FIELDS },
    ]);
    res.status(200).json(songs);
  } catch (error) {
    next(error);
  }
};

//* there is no listening history yet, so these sections are random picks
export const featuredSongs = randomSongs(6);
export const madeForYouSongs = randomSongs(6);
export const trendingSongs = randomSongs(6);

//* public catalogue for the "Show all" view
export const getCatalogue = async (_req, res, next) => {
  try {
    const songs = await Song.find({}, SONG_FIELDS).sort({ createdAt: -1 });
    res.status(200).json(songs);
  } catch (error) {
    next(error);
  }
};
