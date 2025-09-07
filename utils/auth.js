// utils/auth.js - FIXED VERSION WITH PROPER ERROR HANDLING
import { account } from './appwrite';
import { ID } from 'react-native-appwrite';

// Get current authenticated user
export const getCurrentUser = async () => {
  try {
    console.log('getCurrentUser: Function called');
    
    if (!account) {
      throw new Error('Account client not initialized');
    }

    console.log('getCurrentUser: About to call account.get()');
    const user = await account.get();
    console.log('getCurrentUser: account.get() successful, user:', user);
    return user;
  } catch (error) {
    console.error('getCurrentUser: Error:', error);
    
    // Handle specific Appwrite errors
    if (error.code === 401) {
      console.log('getCurrentUser: User not authenticated');
      return null;
    }
    
    if (error.message?.includes('Network')) {
      console.error('getCurrentUser: Network error');
      throw new Error('Network connection failed');
    }
    
    // For other errors, return null to indicate no user
    console.log('getCurrentUser: Unknown error, returning null');
    return null;
  } finally {
    console.log('getCurrentUser: Function finished (try/catch/finally complete)');
  }
};

// Login user
export const login = async (email, password) => {
  try {
    console.log('login: Attempting login for email:', email);
    
    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    if (!account) {
      throw new Error('Account client not initialized');
    }

    // Create email session
    const session = await account.createEmailSession(email, password);
    console.log('login: Session created successfully');
    
    // Get user details
    const user = await account.get();
    console.log('login: User retrieved successfully:', user.name);
    
    return user;
  } catch (error) {
    console.error('login: Error:', error);
    
    let errorMessage = 'Login failed';
    
    if (error.code === 401) {
      errorMessage = 'Invalid email or password';
    } else if (error.code === 429) {
      errorMessage = 'Too many login attempts. Please try again later.';
    } else if (error.message?.includes('Network')) {
      errorMessage = 'Network connection failed';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    // Show alert to user
    const { Alert } = require('react-native');
    Alert.alert('Login Error', errorMessage);
    
    return null;
  }
};

// Register new user
export const register = async (email, password, name) => {
  try {
    console.log('register: Attempting registration for email:', email);
    
    if (!email || !password || !name) {
      throw new Error('Email, password, and name are required');
    }

    if (!account) {
      throw new Error('Account client not initialized');
    }

    // Create user account
    const user = await account.create(ID.unique(), email, password, name);
    console.log('register: Account created successfully:', user.name);
    
    // Automatically log in the user after registration
    const session = await account.createEmailSession(email, password);
    console.log('register: Auto-login successful');
    
    // Get updated user details
    const currentUser = await account.get();
    console.log('register: User details retrieved:', currentUser.name);
    
    return currentUser;
  } catch (error) {
    console.error('register: Error:', error);
    
    let errorMessage = 'Registration failed';
    
    if (error.code === 409) {
      errorMessage = 'An account with this email already exists';
    } else if (error.code === 400) {
      if (error.message?.includes('password')) {
        errorMessage = 'Password must be at least 8 characters long';
      } else if (error.message?.includes('email')) {
        errorMessage = 'Please enter a valid email address';
      } else {
        errorMessage = 'Invalid registration data';
      }
    } else if (error.message?.includes('Network')) {
      errorMessage = 'Network connection failed';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    // Show alert to user
    const { Alert } = require('react-native');
    Alert.alert('Registration Error', errorMessage);
    
    return null;
  }
};

// Logout user
export const logout = async () => {
  try {
    console.log('logout: Attempting logout');
    
    if (!account) {
      throw new Error('Account client not initialized');
    }

    // Delete current session
    await account.deleteSession('current');
    console.log('logout: Session deleted successfully');
    
    return true;
  } catch (error) {
    console.error('logout: Error:', error);
    
    // Even if logout fails, we can consider it successful from the app's perspective
    // as the user wants to be logged out
    if (error.code === 401) {
      console.log('logout: User was already logged out');
      return true;
    }
    
    let errorMessage = 'Logout failed';
    
    if (error.message?.includes('Network')) {
      errorMessage = 'Network connection failed, but you have been logged out locally';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    // Show alert but still return true as user wanted to logout
    const { Alert } = require('react-native');
    Alert.alert('Logout Warning', errorMessage);
    
    return true;
  }
};

// Check if user is authenticated
export const isAuthenticated = async () => {
  try {
    const user = await getCurrentUser();
    return user !== null;
  } catch (error) {
    console.error('isAuthenticated: Error:', error);
    return false;
  }
};