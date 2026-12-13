import mongoose from "mongoose";
import { Song } from "../models/song.model.js";
import { Album } from "../models/album.model.js";
import { config } from "dotenv";

config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    //* Clear existing data
    await Album.deleteMany({});
    await Song.deleteMany({});

    //* First, create all songs
    const createdSongs = await Song.insertMany([
      {
        title: "Hamare Sath Sri Raghunath",
        artist: "Prem bhushan ji maharaj",
        imageUrl: "/albums/1.jpg",
        audioUrl: "/songs/Hamare-sath-shree-raghunath.mp3",
        plays: Math.floor(Math.random() * 5000),
        duration: 272, // 0:39
      },
      {
        title: "Shri Ram Janki Baithe Hai",
        artist: "Lakhbir Singh Lakkha",
        imageUrl: "/cover-images/2.jpg",
        audioUrl: "/songs/Shri-Ram-Janki.mp3",
        plays: Math.floor(Math.random() * 5000),
        duration: 512, // 0:36
      },
      {
        title: "Namo Namo",
        artist: "Amit Trivedi",
        imageUrl: "/albums/1.jpg",
        audioUrl: "/songs/Namo-Namo.mp3",
        plays: Math.floor(Math.random() * 5000),
        duration: 322, // 0:36
      },
      {
        title: "Mat kar maya ko ahankar",
        artist: "Kabir Café",
        imageUrl: "/cover-images/4.jpg",
        audioUrl: "/songs/Matkar-Maya-Ko-Ahankar.mp3",
        plays: Math.floor(Math.random() * 5000),
        duration: 365, // 0:39
      },
      {
        title: "Vaishnav Jan",
        artist: "Lata Mangeshkar",
        imageUrl: "/cover-images/4.jpg",
        audioUrl: "/songs/viashnav-jan.mp3",
        plays: Math.floor(Math.random() * 5000),
        duration: 254, // 0:24
      },
    ]);

    //* Create albums with references to song IDs
    const albums = [
      {
        title: "Devotional Songs",
        artist: "Various Artists",
        imageUrl: "/albums/1.jpg",
        releaseYear: 2016,
        songs: createdSongs.slice(0, 5).map((song) => song._id),
      },
    ];

    //* Insert all albums
    const createdAlbums = await Album.insertMany(albums);

    //* Update songs with their album references
    for (let i = 0; i < createdAlbums.length; i++) {
      const album = createdAlbums[i];
      const albumSongs = albums[i].songs;

      await Song.updateMany(
        { _id: { $in: albumSongs } },
        { albumId: album._id }
      );
    }

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    mongoose.connection.close();
  }
};

seedDatabase();