import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export type ActivityType = 
  | 'analysis' 
  | 'comparison' 
  | 'deadline' 
  | 'chat' 
  | 'profile_update' 
  | 'login'
  | 'signup';

export interface ActivityLog {
  userId: string;
  type: ActivityType;
  description: string;
  metadata?: Record<string, any>;
}

/**
 * Logs a user action to Firestore.
 * @param activity The activity details to log.
 */
export async function logActivity(activity: ActivityLog) {
  try {
    await addDoc(collection(db, 'activities'), {
      ...activity,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error logging activity:", error);
    // We don't want to crash the app if logging fails, but we should know about it.
  }
}
