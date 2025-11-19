// appwrite.js
import { Client, Databases, ID, Query } from 'appwrite';

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const DATABASE_ID = "691c840a0015a3ab88cb";   // your database
const COLLECTION_ID = "metrics";               // your table ID
const ENDPOINT = "https://syd.cloud.appwrite.io/v1";   // your region

const client = new Client()
  .setEndpoint(ENDPOINT)
  .setProject(PROJECT_ID);

const databases = new Databases(client);

// Create or update search metric
export const updateSearchCount = async (searchTerm, movie) => {
  try {
    // Find existing row
    const result = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.equal("searchTerm", searchTerm)
    ]);

    // 1️⃣ If search term already exists → update count
    if (result.documents.length > 0) {
      const doc = result.documents[0];

      await databases.updateDocument(
        DATABASE_ID,
        COLLECTION_ID,
        doc.$id,
        {
          count: doc.count + 1
        }
      );

    } else {
      // 2️⃣ Otherwise create a new row
      await databases.createDocument(
        DATABASE_ID,
        COLLECTION_ID,
        ID.unique(),
        {
          searchTerm,
          count: 1,
          movie_id: movie.id,
          poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
        }
      );
    }
  } catch (error) {
    console.error("updateSearchCount error:", error);
  }
};

// Get top 5 trending by count
export const getTrendingMovies = async () => {
  try {
    const result = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [
      Query.orderDesc("count"),
      Query.limit(5)
    ]);

    return result.documents;
  } catch (error) {
    console.error("getTrendingMovies error:", error);
    return [];
  }
};
