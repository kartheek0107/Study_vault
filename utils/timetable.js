// utils/timetable.js - FIXED VERSION
import { databases, config } from './appwrite';
import { ID, Query } from 'react-native-appwrite';

// Get timetable slots for a specific day
export const getTimetableForDay = async (day, userId = 'default_user') => {
  try {
    console.log('getTimetableForDay: Fetching timetable for day:', day, 'user:', userId);
    
    if (!day) {
      throw new Error('Day is required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    const response = await databases.listDocuments(
      config.databaseId,
      config.collections.timetable,
      [
        Query.equal('day', day),
        Query.equal('userId', userId),
        Query.orderAsc('slot')
      ]
    );
    
    console.log('getTimetableForDay: Success, found', response.documents?.length || 0, 'slots');
    return response.documents || [];
  } catch (error) {
    console.error('getTimetableForDay: Error:', error);
    
    if (error.code === 404) {
      console.log('getTimetableForDay: Collection not found, returning empty array');
      return [];
    }
    
    return [];
  }
};

// Save a timetable slot
export const saveTimetableSlot = async (day, slot, time, subjectId, userId = 'default_user') => {
  try {
    console.log('saveTimetableSlot: Saving slot', slot, 'for day:', day);
    
    if (!day || !slot || !time || !subjectId) {
      throw new Error('Day, slot, time, and subject ID are required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    // Check if slot already exists for this day/slot/user combination
    const existing = await databases.listDocuments(
      config.databaseId,
      config.collections.timetable,
      [
        Query.equal('day', day),
        Query.equal('slot', slot),
        Query.equal('userId', userId)
      ]
    );

    let response;
    if (existing.documents && existing.documents.length > 0) {
      // Update existing slot
      response = await databases.updateDocument(
        config.databaseId,
        config.collections.timetable,
        existing.documents[0].$id,
        {
          time: time,
          subjectId: subjectId,
          updatedAt: new Date().toISOString(),
        }
      );
      console.log('saveTimetableSlot: Updated existing slot');
    } else {
      // Create new slot
      response = await databases.createDocument(
        config.databaseId,
        config.collections.timetable,
        ID.unique(),
        {
          day: day,
          slot: slot,
          time: time,
          subjectId: subjectId,
          userId: userId,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      );
      console.log('saveTimetableSlot: Created new slot');
    }
    
    return response;
  } catch (error) {
    console.error('saveTimetableSlot: Error:', error);
    throw error;
  }
};

// Delete a timetable slot
export const deleteTimetableSlot = async (slotId) => {
  try {
    console.log('deleteTimetableSlot: Deleting slot with ID:', slotId);
    
    if (!slotId) {
      throw new Error('Slot ID is required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    const response = await databases.deleteDocument(
      config.databaseId,
      config.collections.timetable,
      slotId
    );
    
    console.log('deleteTimetableSlot: Success');
    return response;
  } catch (error) {
    console.error('deleteTimetableSlot: Error:', error);
    
    if (error.code === 404) {
      throw new Error('Timetable slot not found');
    }
    
    throw error;
  }
};

// Get full week timetable
export const getWeekTimetable = async (userId = 'default_user') => {
  try {
    console.log('getWeekTimetable: Fetching full week timetable for user:', userId);
    
    if (!databases) {
      throw new Error('Database client not initialized');
    }

    const response = await databases.listDocuments(
      config.databaseId,
      config.collections.timetable,
      [
        Query.equal('userId', userId),
        Query.orderAsc('day'),
        Query.orderAsc('slot')
      ]
    );
    
    // Group by day
    const weekTimetable = {};
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    
    days.forEach(day => {
      weekTimetable[day] = [];
    });
    
    if (response.documents) {
      response.documents.forEach(slot => {
        if (weekTimetable[slot.day]) {
          weekTimetable[slot.day].push(slot);
        }
      });
    }
    
    console.log('getWeekTimetable: Success');
    return weekTimetable;
  } catch (error) {
    console.error('getWeekTimetable: Error:', error);
    
    if (error.code === 404) {
      return {};
    }
    
    return {};
  }
};