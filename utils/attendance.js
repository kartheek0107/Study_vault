// utils/attendance.js - FIXED VERSION
import { databases, config } from './appwrite';
import { ID, Query } from 'react-native-appwrite';

// Get attendance records for a specific subject and user
export const getAttendanceForSubject = async (subjectId, userId = 'default_user') => {
  try {
    console.log('getAttendanceForSubject: Fetching attendance for subject:', subjectId, 'user:', userId);
    
    if (!subjectId) {
      throw new Error('Subject ID is required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    const response = await databases.listDocuments(
      config.databaseId,
      config.collections.attendance,
      [
        Query.equal('subjectId', subjectId),
        Query.equal('userId', userId),
        Query.orderDesc('date')
      ]
    );
    
    // Convert array of documents to date-status object
    const attendanceMap = {};
    if (response.documents) {
      response.documents.forEach(doc => {
        attendanceMap[doc.date] = doc.status;
      });
    }
    
    console.log('getAttendanceForSubject: Success, found', Object.keys(attendanceMap).length, 'records');
    return attendanceMap;
  } catch (error) {
    console.error('getAttendanceForSubject: Error:', error);
    
    if (error.code === 404) {
      console.log('getAttendanceForSubject: Collection not found, returning empty object');
      return {};
    }
    
    return {};
  }
};

// Mark attendance for a specific date
export const markAttendance = async (date, subjectId, status, userId = 'default_user') => {
  try {
    console.log('markAttendance: Marking', status, 'for date:', date, 'subject:', subjectId);
    
    if (!date || !subjectId || !status) {
      throw new Error('Date, subject ID, and status are required');
    }

    if (!databases) {
      throw new Error('Database client not initialized');
    }

    // Check if attendance already exists for this date
    const existing = await databases.listDocuments(
      config.databaseId,
      config.collections.attendance,
      [
        Query.equal('date', date),
        Query.equal('subjectId', subjectId),
        Query.equal('userId', userId)
      ]
    );

    let response;
    if (existing.documents && existing.documents.length > 0) {
      // Update existing record
      response = await databases.updateDocument(
        config.databaseId,
        config.collections.attendance,
        existing.documents[0].$id,
        {
          status: status,
          updatedAt: new Date().toISOString(),
        }
      );
      console.log('markAttendance: Updated existing record');
    } else {
      // Create new record
      response = await databases.createDocument(
        config.databaseId,
        config.collections.attendance,
        ID.unique(),
        {
          date: date,
          subjectId: subjectId,
          userId: userId,
          status: status,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      );
      console.log('markAttendance: Created new record');
    }
    
    return response;
  } catch (error) {
    console.error('markAttendance: Error:', error);
    throw error;
  }
};

// Calculate attendance percentage
export const calculateAttendance = (attendanceRecords) => {
  try {
    if (!attendanceRecords || typeof attendanceRecords !== 'object') {
      return 0;
    }

    const records = Object.values(attendanceRecords);
    if (records.length === 0) {
      return 0;
    }

    const presentCount = records.filter(status => status === 'present').length;
    const totalCount = records.length;
    
    return (presentCount / totalCount) * 100;
  } catch (error) {
    console.error('calculateAttendance: Error:', error);
    return 0;
  }
};

// Project attendance - calculate how many classes needed for 75%
export const projectAttendance = (attendanceRecords) => {
  try {
    if (!attendanceRecords || typeof attendanceRecords !== 'object') {
      return { required: 0, maxSkip: 0 };
    }

    const records = Object.values(attendanceRecords);
    const presentCount = records.filter(status => status === 'present').length;
    const totalCount = records.length;
    
    if (totalCount === 0) {
      return { required: 0, maxSkip: 0 };
    }

    const currentPercentage = (presentCount / totalCount) * 100;
    
    if (currentPercentage >= 75) {
      // Calculate how many classes can be skipped while maintaining 75%
      const maxTotalForCurrentPresent = Math.floor(presentCount / 0.75);
      const maxSkip = Math.max(0, maxTotalForCurrentPresent - totalCount);
      return { required: 0, maxSkip: maxSkip };
    } else {
      // Calculate how many classes need to be attended to reach 75%
      // presentCount + required = 0.75 * (totalCount + required)
      // presentCount + required = 0.75 * totalCount + 0.75 * required
      // 0.25 * required = 0.75 * totalCount - presentCount
      const required = Math.ceil((0.75 * totalCount - presentCount) / 0.25);
      return { required: Math.max(0, required), maxSkip: 0 };
    }
  } catch (error) {
    console.error('projectAttendance: Error:', error);
    return { required: 0, maxSkip: 0 };
  }
};