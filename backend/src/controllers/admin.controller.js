import { Song } from "../models/song.model.js";
import { Album } from "../models/album.model.js";
import cloudinary from "../lib/cloudinary.js";
import fs from "fs/promises";
import { isAdminUser } from "../middleware/auth.middleware.js";

const httpError = (status, message) => Object.assign(new Error(message), { status });

//* upload file to cloudinary, always cleaning up the temp file
const uploadToCloudinary = async (file) => {
  try {
    const data = await cloudinary.uploader.upload(file.tempFilePath, {
      resource_type: "auto",
      timeout: 6000000,
    });
    return data.secure_url;
  } catch (error) {
    console.error("error uploading file", error);
    throw new Error("Error uploading file");
  } finally {
    await fs.unlink(file.tempFilePath).catch(() => {});
  }
};

//* https://res.cloudinary.com/<cloud>/<resource_type>/upload/[v123/]<folder/>id.ext
const parseCloudinaryUrl = (url) => {
  const match = url?.match(/\/(image|video|raw)\/upload\/(?:v\d+\/)?(.+?)(?:\.[^./]+)?$/);
  return match ? { resourceType: match[1], publicId: match[2] } : null;
};

//* best-effort: a missing remote asset must not block deleting the record
const deleteFromCloudinary = async (...urls) => {
  await Promise.all(
    urls.map(async (url) => {
      const parsed = parseCloudinaryUrl(url);
      if (!parsed) return;
      try {
        await cloudinary.uploader.destroy(parsed.publicId, {
          resource_type: parsed.resourceType,
        });
      } catch (error) {
        console.error("error deleting cloudinary asset", url, error);
      }
    })
  );
};

export const createSong = async (req, res, next) => {
  try {
    if (!req.files?.audioFile || !req.files?.imageFile) {
      throw httpError(400, "Please upload both an audio file and an image");
    }
    const { title, artist, albumId, duration } = req.body;
    if (!title || !artist) throw httpError(400, "Title and artist are required");

    let album = null;
    if (albumId) {
      album = await Album.findById(albumId);
      if (!album) throw httpError(404, "Album not found");
    }

    const [audioUrl, imageUrl] = await Promise.all([
      uploadToCloudinary(req.files.audioFile),
      uploadToCloudinary(req.files.imageFile),
    ]);

    const song = await Song.create({
      title,
      artist,
      audioUrl,
      imageUrl,
      duration: Math.round(Number(duration) || 0),
      albumId: album?._id ?? null,
    });

    if (album) {
      await Album.findByIdAndUpdate(album._id, { $push: { songs: song._id } });
    }
    res.status(201).json({ message: "Song created successfully", song });
  } catch (error) {
    next(error);
  }
};

export const deleteSong = async (req, res, next) => {
  try {
    const { id } = req.params;
    const song = await Song.findById(id);
    if (!song) throw httpError(404, "Song not found");

    if (song.albumId) {
      await Album.findByIdAndUpdate(song.albumId, { $pull: { songs: song._id } });
    }
    await Song.findByIdAndDelete(id);
    await deleteFromCloudinary(song.audioUrl, song.imageUrl);

    res.status(200).json({ message: "Song deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const createAlbum = async (req, res, next) => {
  try {
    const { title, artist, releaseYear } = req.body;
    if (!req.files?.imageFile) throw httpError(400, "Please upload an album image");
    if (!title || !artist) throw httpError(400, "Title and artist are required");

    const imageUrl = await uploadToCloudinary(req.files.imageFile);
    const album = await Album.create({
      title,
      artist,
      imageUrl,
      releaseYear: releaseYear ? Number(releaseYear) : undefined,
    });

    res.status(201).json({ message: "Album created successfully", album });
  } catch (error) {
    next(error);
  }
};

export const deleteAlbum = async (req, res, next) => {
  try {
    const { id } = req.params;
    const album = await Album.findById(id);
    if (!album) throw httpError(404, "Album not found");

    const songs = await Song.find({ albumId: id });
    await Song.deleteMany({ albumId: id });
    await Album.findByIdAndDelete(id);
    await deleteFromCloudinary(
      album.imageUrl,
      ...songs.flatMap((s) => [s.audioUrl, s.imageUrl])
    );

    res.status(200).json({ message: "Album deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const checkAdmin = async (req, res, next) => {
  try {
    res.status(200).json({ admin: await isAdminUser(req.auth.userId) });
  } catch (error) {
    next(error);
  }
};
