// utils/syllabus.js - FIXED VERSION WITH PROPER ERROR HANDLING
import { databases } from './appwrite';
import { ID, Query } from 'react-native-appwrite';

// Database and Collection IDs - Make sure these match your Appwrite setup
const DATABASE_ID = 'study_app_db'; // Replace with your actual database ID
const SUBJECTS_COLLECTION_ID = 'subjects'; // Replace with your actual collection ID
const UNITS_COLLECTION_ID = 'units';
const TOPICS_COLLECTION_ID = 'topics';
const NOTES_COLLECTION_ID = 'notes';

// Get all subjects for a user
export const getSubjects = async (userId = 'default_user') => {
  try {
    console.log('getSubjects: Fetching subjects for userId:', userId);
    
    if (!databases) {
      throw new Error('Database client not initialized');
    }

    const response = await databases.listDocuments(
      DATABASE_ID,
      SUBJECTS_COLLECTION_ID,
      [
        Query.equal('userId', userId),
        Query.orderAsc('name')
      ]
    );
    
    console.log('getSubjects: Success, found', response.documents?.length || 0, 'subjects');
    return response.documents || [];
  } catch (error) {
    console.error('getSubjects: Error:', error);
    
    // Handle specific Appwrite errors
    if (error.code === 404) {
      console.log('getSubjects: Collection not found, returning empty array');
      return [];
    }
    
    if (error.code === 401) {
      throw new Error('Authentication required');
    }
    
    if (error.message?.includes('Database not found')) {
      throw new Error('Database not configured properly');
    }
    
    if (error.message?.includes('Collection not found')) {
      console.log('getSubjects: Collection not found, returning empty array');
      return [];
    }
    
    // For other errors, return empty array to prevent app crashes
    console.log('getSubjects: Unknown error, returning empty array');
    return [];
  }
};

// Create a new subject
export const createSubject = async (name, userId = 'default_user') => {
  try {
    console.log('createSubject: Creating subject', name, 'for userId:', userId);
    
    if (!name?.trim()) {
      throw new Error('Subject name is required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    const response = await databases.createDocument(
      DATABASE_ID,
      SUBJECTS_COLLECTION_ID,
      ID.unique(),
      {
        name: name.trim(),
        userId: userId,
        createdAt: new Date().toISOString(),
      }
    );
    
    console.log('createSubject: Success, created subject with ID:', response.$id);
    return response;
  } catch (error) {
    console.error('createSubject: Error:', error);
    
    if (error.code === 401) {
      throw new Error('Authentication required');
    }
    
    if (error.message?.includes('Database not found')) {
      throw new Error('Database not configured properly');
    }
    
    if (error.message?.includes('Collection not found')) {
      throw new Error('Subjects collection not found');
    }
    
    throw error;
  }
};

// Delete a subject and all related data
export const deleteSubject = async (subjectId) => {
  try {
    console.log('deleteSubject: Deleting subject with ID:', subjectId);
    
    if (!subjectId) {
      throw new Error('Subject ID is required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    // TODO: In a production app, you might want to delete related units, topics, and notes
    // For now, we'll just delete the subject
    
    const response = await databases.deleteDocument(
      DATABASE_ID,
      SUBJECTS_COLLECTION_ID,
      subjectId
    );
    
    console.log('deleteSubject: Success, deleted subject');
    return response;
  } catch (error) {
    console.error('deleteSubject: Error:', error);
    
    if (error.code === 401) {
      throw new Error('Authentication required');
    }
    
    if (error.code === 404) {
      throw new Error('Subject not found');
    }
    
    throw error;
  }
};

// Get a single subject by ID
export const getSubject = async (subjectId) => {
  try {
    console.log('getSubject: Fetching subject with ID:', subjectId);
    
    if (!subjectId) {
      throw new Error('Subject ID is required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    const response = await databases.getDocument(
      DATABASE_ID,
      SUBJECTS_COLLECTION_ID,
      subjectId
    );
    
    console.log('getSubject: Success, found subject:', response.name);
    return response;
  } catch (error) {
    console.error('getSubject: Error:', error);
    
    if (error.code === 404) {
      throw new Error('Subject not found');
    }
    
    throw error;
  }
};

// Get units for a subject
export const getUnits = async (subjectId) => {
  try {
    console.log('getUnits: Fetching units for subject:', subjectId);
    
    if (!subjectId) {
      throw new Error('Subject ID is required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    const response = await databases.listDocuments(
      DATABASE_ID,
      UNITS_COLLECTION_ID,
      [
        Query.equal('subjectId', subjectId),
        Query.orderAsc('name')
      ]
    );
    
    console.log('getUnits: Success, found', response.documents?.length || 0, 'units');
    return response.documents || [];
  } catch (error) {
    console.error('getUnits: Error:', error);
    
    if (error.code === 404) {
      return [];
    }
    
    return [];
  }
};

// Create a new unit
export const createUnit = async (name, subjectId) => {
  try {
    console.log('createUnit: Creating unit', name, 'for subject:', subjectId);
    
    if (!name?.trim() || !subjectId) {
      throw new Error('Unit name and subject ID are required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    const response = await databases.createDocument(
      DATABASE_ID,
      UNITS_COLLECTION_ID,
      ID.unique(),
      {
        name: name.trim(),
        subjectId: subjectId,
        createdAt: new Date().toISOString(),
      }
    );
    
    console.log('createUnit: Success, created unit with ID:', response.$id);
    return response;
  } catch (error) {
    console.error('createUnit: Error:', error);
    throw error;
  }
};

// Get topics for a unit
export const getTopics = async (unitId) => {
  try {
    console.log('getTopics: Fetching topics for unit:', unitId);
    
    if (!unitId) {
      throw new Error('Unit ID is required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    const response = await databases.listDocuments(
      DATABASE_ID,
      TOPICS_COLLECTION_ID,
      [
        Query.equal('unitId', unitId),
        Query.orderAsc('name')
      ]
    );
    
    console.log('getTopics: Success, found', response.documents?.length || 0, 'topics');
    return response.documents || [];
  } catch (error) {
    console.error('getTopics: Error:', error);
    
    if (error.code === 404) {
      return [];
    }
    
    return [];
  }
};

// Create a new topic
export const createTopic = async (name, unitId) => {
  try {
    console.log('createTopic: Creating topic', name, 'for unit:', unitId);
    
    if (!name?.trim() || !unitId) {
      throw new Error('Topic name and unit ID are required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    const response = await databases.createDocument(
      DATABASE_ID,
      TOPICS_COLLECTION_ID,
      ID.unique(),
      {
        name: name.trim(),
        unitId: unitId,
        createdAt: new Date().toISOString(),
      }
    );
    
    console.log('createTopic: Success, created topic with ID:', response.$id);
    return response;
  } catch (error) {
    console.error('createTopic: Error:', error);
    throw error;
  }
};

// Get notes for a topic
export const getNotes = async (topicId) => {
  try {
    console.log('getNotes: Fetching notes for topic:', topicId);
    
    if (!topicId) {
      throw new Error('Topic ID is required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    const response = await databases.listDocuments(
      DATABASE_ID,
      NOTES_COLLECTION_ID,
      [
        Query.equal('topicId', topicId),
        Query.orderDesc('$createdAt')
      ]
    );
    
    console.log('getNotes: Success, found', response.documents?.length || 0, 'notes');
    return response.documents || [];
  } catch (error) {
    console.error('getNotes: Error:', error);
    
    if (error.code === 404) {
      return [];
    }
    
    return [];
  }
};

// Save notes for a topic
export const saveNotes = async (topicId, content) => {
  try {
    console.log('saveNotes: Saving notes for topic:', topicId);
    
    if (!topicId || content === undefined) {
      throw new Error('Topic ID and content are required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    // First, try to get existing notes
    const existingNotes = await getNotes(topicId);
    
    let response;
    if (existingNotes.length > 0) {
      // Update existing notes
      response = await databases.updateDocument(
        DATABASE_ID,
        NOTES_COLLECTION_ID,
        existingNotes[0].$id,
        {
          content: content,
          updatedAt: new Date().toISOString(),
        }
      );
      console.log('saveNotes: Updated existing notes');
    } else {
      // Create new notes
      response = await databases.createDocument(
        DATABASE_ID,
        NOTES_COLLECTION_ID,
        ID.unique(),
        {
          topicId: topicId,
          content: content,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      );
      console.log('saveNotes: Created new notes');
    }
    
    return response;
  } catch (error) {
    console.error('saveNotes: Error:', error);
    throw error;
  }
};