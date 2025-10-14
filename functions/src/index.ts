import * as admin from "firebase-admin";

// Initialize Firebase Admin
admin.initializeApp();

// Export all Cloud Functions
export {documentProcessor} from "./documentProcessor";
export {handleAIChat, triggerEmergencyAlert} from "./aiChat";
