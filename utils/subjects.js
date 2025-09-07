// utils/subjects.js
import { databases, config, Query } from './appwrite';

// Get subjects for the user (same pattern as your attendance)
export const getSubjectsForUser = async (userId) => {
  try {
    const response = await databases.listDocuments(config.databaseId, config.collections.subjects, [
      Query.equal('userId', userId),
      Query.orderAsc('name')
    ]);
    return response.documents;
  } catch (error) {
    console.error('Error fetching subjects:', error);
    throw error;
  }
};