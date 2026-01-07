// firebase-config.js
// Firebase Configuration and Initialization

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where, orderBy, limit, increment, getDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDcFgLU7baN3NptNFcv3NgwL6jHgKi_BCI",
  authDomain: "pleasepassthesalt-b576f.firebaseapp.com",
  projectId: "pleasepassthesalt-b576f",
  storageBucket: "pleasepassthesalt-b576f.firebasestorage.app",
  messagingSenderId: "428427794188",
  appId: "1:428427794188:web:c0b813ff76277900785b29",
  measurementId: "G-QSV99WXS68"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

// ============================================
// STORY SUBMISSION FUNCTIONS
// ============================================

/**
 * Submit a new story
 * @param {Object} storyData - Story submission data
 * @returns {Promise<string>} - Story ID
 */
export async function submitStory(storyData) {
  try {
    const story = {
      text: storyData.text,
      category: storyData.category,
      authorName: storyData.authorName || null,
      authorLocation: storyData.authorLocation || null,
      submittedAt: new Date().toISOString(),
      status: 'pending', // pending, approved, rejected
      likes: 0,
      reports: 0,
      isAnonymized: true,
      ipAddress: storyData.ipAddress || null, // For moderation purposes
    };

    // Add return story request if provided
    if (storyData.returnStoryEmail) {
      story.returnStoryEmail = storyData.returnStoryEmail;
    }
    if (storyData.returnStorySMS) {
      story.returnStorySMS = storyData.returnStorySMS;
    }

    const docRef = await addDoc(collection(db, 'stories'), story);
    
    console.log('Story submitted successfully:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error submitting story:', error);
    throw error;
  }
}

/**
 * Anonymize text by removing names and identifying information
 * @param {string} text - Original text
 * @returns {string} - Anonymized text
 */
export function anonymizeText(text) {
  let anonymized = text;
  
  // Basic name detection patterns
  // This is simplified - in production, use a proper NLP library
  
  // Replace common relationship terms that might be names
  const namePatterns = [
    // Capitalized words that might be names (but keep common words)
    /\b(?!I|The|A|An|But|So|And|Or|When|Where|Why|How|What|That|This|It|He|She|They|We|You)\b([A-Z][a-z]+)\b/g,
  ];
  
  // Common replacements
  const replacements = {
    // Will be replaced contextually
  };
  
  // Replace potential names with generic terms
  anonymized = anonymized.replace(namePatterns[0], (match) => {
    // Keep if it's at the start of a sentence
    return 'my partner';
  });
  
  // Replace specific identifying information
  anonymized = anonymized.replace(/\b\d{3}-\d{3}-\d{4}\b/g, '[phone number]');
  anonymized = anonymized.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[email address]');
  anonymized = anonymized.replace(/\b\d{1,5}\s\w+\s(?:Street|St|Avenue|Ave|Road|Rd|Lane|Ln|Drive|Dr|Court|Ct)\b/gi, '[address]');
  
  return anonymized;
}

// ============================================
// STORY RETRIEVAL FUNCTIONS
// ============================================

/**
 * Get approved stories
 * @param {number} limitCount - Number of stories to retrieve
 * @param {string} category - Optional category filter
 * @returns {Promise<Array>} - Array of stories
 */
export async function getStories(limitCount = 20, category = null) {
  try {
    let q = query(
      collection(db, 'stories'),
      where('status', '==', 'approved'),
      orderBy('submittedAt', 'desc'),
      limit(limitCount)
    );
    
    if (category) {
      q = query(
        collection(db, 'stories'),
        where('status', '==', 'approved'),
        where('category', '==', category),
        orderBy('submittedAt', 'desc'),
        limit(limitCount)
      );
    }
    
    const querySnapshot = await getDocs(q);
    const stories = [];
    
    querySnapshot.forEach((doc) => {
      stories.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return stories;
  } catch (error) {
    console.error('Error fetching stories:', error);
    throw error;
  }
}

/**
 * Get a single story by ID
 * @param {string} storyId - Story ID
 * @returns {Promise<Object>} - Story object
 */
export async function getStory(storyId) {
  try {
    const docRef = doc(db, 'stories', storyId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return {
        id: docSnap.id,
        ...docSnap.data()
      };
    } else {
      throw new Error('Story not found');
    }
  } catch (error) {
    console.error('Error fetching story:', error);
    throw error;
  }
}

/**
 * Get stories by category with count
 * @returns {Promise<Object>} - Category counts
 */
export async function getCategoryCounts() {
  try {
    const categories = [
      'chores',
      'silent',
      'holiday',
      'wrong-words',
      'date-night',
      'miscommunication'
    ];
    
    const counts = {};
    
    for (const category of categories) {
      const q = query(
        collection(db, 'stories'),
        where('status', '==', 'approved'),
        where('category', '==', category)
      );
      
      const querySnapshot = await getDocs(q);
      counts[category] = querySnapshot.size;
    }
    
    return counts;
  } catch (error) {
    console.error('Error fetching category counts:', error);
    throw error;
  }
}

// ============================================
// INTERACTION FUNCTIONS
// ============================================

/**
 * Like a story
 * @param {string} storyId - Story ID
 * @returns {Promise<void>}
 */
export async function likeStory(storyId) {
  try {
    const storyRef = doc(db, 'stories', storyId);
    await updateDoc(storyRef, {
      likes: increment(1)
    });
    
    console.log('Story liked successfully');
  } catch (error) {
    console.error('Error liking story:', error);
    throw error;
  }
}

/**
 * Report a story
 * @param {string} storyId - Story ID
 * @param {string} reason - Report reason
 * @returns {Promise<void>}
 */
export async function reportStory(storyId, reason) {
  try {
    // Increment report count
    const storyRef = doc(db, 'stories', storyId);
    await updateDoc(storyRef, {
      reports: increment(1)
    });
    
    // Create a report record
    await addDoc(collection(db, 'reports'), {
      storyId: storyId,
      reason: reason,
      reportedAt: new Date().toISOString(),
      status: 'pending'
    });
    
    console.log('Story reported successfully');
  } catch (error) {
    console.error('Error reporting story:', error);
    throw error;
  }
}

// ============================================
// ADMIN FUNCTIONS
// ============================================

/**
 * Get pending stories for moderation
 * @returns {Promise<Array>} - Array of pending stories
 */
export async function getPendingStories() {
  try {
    const q = query(
      collection(db, 'stories'),
      where('status', '==', 'pending'),
      orderBy('submittedAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const stories = [];
    
    querySnapshot.forEach((doc) => {
      stories.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return stories;
  } catch (error) {
    console.error('Error fetching pending stories:', error);
    throw error;
  }
}

/**
 * Approve a story
 * @param {string} storyId - Story ID
 * @returns {Promise<void>}
 */
export async function approveStory(storyId) {
  try {
    const storyRef = doc(db, 'stories', storyId);
    await updateDoc(storyRef, {
      status: 'approved',
      approvedAt: new Date().toISOString()
    });
    
    console.log('Story approved successfully');
  } catch (error) {
    console.error('Error approving story:', error);
    throw error;
  }
}

/**
 * Reject a story
 * @param {string} storyId - Story ID
 * @param {string} reason - Rejection reason
 * @returns {Promise<void>}
 */
export async function rejectStory(storyId, reason) {
  try {
    const storyRef = doc(db, 'stories', storyId);
    await updateDoc(storyRef, {
      status: 'rejected',
      rejectedAt: new Date().toISOString(),
      rejectionReason: reason
    });
    
    console.log('Story rejected successfully');
  } catch (error) {
    console.error('Error rejecting story:', error);
    throw error;
  }
}

/**
 * Delete a story permanently
 * @param {string} storyId - Story ID
 * @returns {Promise<void>}
 */
export async function deleteStory(storyId) {
  try {
    await deleteDoc(doc(db, 'stories', storyId));
    console.log('Story deleted successfully');
  } catch (error) {
    console.error('Error deleting story:', error);
    throw error;
  }
}

/**
 * Get reported stories
 * @returns {Promise<Array>} - Array of reported stories with report details
 */
export async function getReportedStories() {
  try {
    // Get stories with reports > 0
    const q = query(
      collection(db, 'stories'),
      where('reports', '>', 0),
      orderBy('reports', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const stories = [];
    
    for (const document of querySnapshot.docs) {
      const storyData = {
        id: document.id,
        ...document.data()
      };
      
      // Get report details for this story
      const reportsQuery = query(
        collection(db, 'reports'),
        where('storyId', '==', document.id),
        where('status', '==', 'pending')
      );
      
      const reportsSnapshot = await getDocs(reportsQuery);
      const reportDetails = [];
      
      reportsSnapshot.forEach((reportDoc) => {
        reportDetails.push({
          id: reportDoc.id,
          ...reportDoc.data()
        });
      });
      
      storyData.reportDetails = reportDetails;
      stories.push(storyData);
    }
    
    return stories;
  } catch (error) {
    console.error('Error fetching reported stories:', error);
    throw error;
  }
}

/**
 * Get admin statistics
 * @returns {Promise<Object>} - Statistics object
 */
export async function getAdminStats() {
  try {
    const stats = {
      totalStories: 0,
      pendingStories: 0,
      approvedStories: 0,
      rejectedStories: 0,
      reportedStories: 0,
      totalLikes: 0
    };
    
    // Get all stories
    const allStoriesQuery = await getDocs(collection(db, 'stories'));
    stats.totalStories = allStoriesQuery.size;
    
    // Count by status and calculate total likes
    allStoriesQuery.forEach((doc) => {
      const data = doc.data();
      if (data.status === 'pending') stats.pendingStories++;
      if (data.status === 'approved') stats.approvedStories++;
      if (data.status === 'rejected') stats.rejectedStories++;
      if (data.reports > 0) stats.reportedStories++;
      stats.totalLikes += data.likes || 0;
    });
    
    return stats;
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    throw error;
  }
}

// ============================================
// STORY MATCHING FOR RETURN EMAILS
// ============================================

/**
 * Find a similar story for return email
 * @param {string} category - Story category
 * @param {string} excludeId - Story ID to exclude (the one just submitted)
 * @returns {Promise<Object>} - Matched story
 */
export async function findSimilarStory(category, excludeId) {
  try {
    const q = query(
      collection(db, 'stories'),
      where('status', '==', 'approved'),
      where('category', '==', category),
      orderBy('submittedAt', 'desc'),
      limit(10)
    );
    
    const querySnapshot = await getDocs(q);
    const stories = [];
    
    querySnapshot.forEach((doc) => {
      if (doc.id !== excludeId) {
        stories.push({
          id: doc.id,
          ...doc.data()
        });
      }
    });
    
    // Return a random story from the results
    if (stories.length > 0) {
      return stories[Math.floor(Math.random() * stories.length)];
    }
    
    return null;
  } catch (error) {
    console.error('Error finding similar story:', error);
    throw error;
  }
}

export { db, storage };
