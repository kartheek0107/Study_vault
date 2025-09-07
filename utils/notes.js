// utils/notes.js
import { databases, config, Query, ID } from './appwrite';

export const getNoteByTopic = async (topicId, userId) => {
  try {
    const response = await databases.listDocuments(config.databaseId, config.collections.notes, [
      Query.equal('topicId', topicId),
      Query.equal('userId', userId),
    ]);
    return response.documents.length > 0 ? response.documents[0] : null;
  } catch (error) {
    console.error(`Error fetching note for topic ${topicId}:`, error);
    return null;
  }
};

export const saveNote = async (topicId, content, userId) => {
  try {
    const existingNote = await getNoteByTopic(topicId, userId);
    if (existingNote) {
      const response = await databases.updateDocument(
        config.databaseId,
        config.collections.notes,
        existingNote.$id,
        { content }
      );
      return response;
    } else {
      const response = await databases.createDocument(
        config.databaseId,
        config.collections.notes,
        ID.unique(),
        { topicId, content, userId }
      );
      return response;
    }
  } catch (error) {
    console.error('Error saving note:', error);
    throw error;
  }
};