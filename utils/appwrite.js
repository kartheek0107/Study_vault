// utils/appwrite.js - ALTERNATIVE SETUP
import { Client, Account, Databases, Query, ID } from 'react-native-appwrite';

// Appwrite Project Config
export const config = {
  endpoint: 'https://fra.cloud.appwrite.io/v1',
  platform: 'co.habit.haha',
  projectId: '6885b6560024b696a255',
  databaseId: '6887b251003051bf2845',
  collections: {
    subjects: '6887b4f800388dd5dca9',
    units: '6887b50c00039e1cedc4',
    topics: '6887b51f003622424935',
    notes: '6887b52b0002441e544c',
    timetable: '6887b5380018a9f7cf64',
    attendance: '6887b5430032341d6ec3',
  }
};

// Initialize client with error handling
let client;
let account;
let databases;

try {
  console.log("Creating Appwrite client...");
  
  client = new Client();
  
  client
    .setEndpoint(config.endpoint)
    .setProject(config.projectId)
    .setPlatform(config.platform);

  account = new Account(client);
  databases = new Databases(client);
  
  console.log("Appwrite services initialized successfully");
  
} catch (error) {
  console.error("Critical error initializing Appwrite:", error);
  
  // Fallback - create mock services to prevent app crash
  account = {
    get: () => Promise.reject(new Error('Appwrite not initialized')),
    createEmailSession: () => Promise.reject(new Error('Appwrite not initialized')),
    create: () => Promise.reject(new Error('Appwrite not initialized')),
    deleteSession: () => Promise.reject(new Error('Appwrite not initialized')),
  };
  
  databases = {
    listDocuments: () => Promise.reject(new Error('Appwrite not initialized')),
    createDocument: () => Promise.reject(new Error('Appwrite not initialized')),
    updateDocument: () => Promise.reject(new Error('Appwrite not initialized')),
    deleteDocument: () => Promise.reject(new Error('Appwrite not initialized')),
    getDocument: () => Promise.reject(new Error('Appwrite not initialized')),
  };
}

export { account, databases, ID, Query };

// Health check function
export const checkAppwriteHealth = async () => {
  try {
    if (!account) {
      throw new Error('Account service not available');
    }
    
    // Try to make a simple call
    await account.get();
    return { status: 'healthy', message: 'Connected to Appwrite' };
  } catch (error) {
    if (error.code === 401) {
      return { status: 'healthy', message: 'Appwrite connected (not authenticated)' };
    }
    return { status: 'error', message: error.message };
  }
};