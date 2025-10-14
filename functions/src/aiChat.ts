import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getConfig, sendSMS, sendEmail } from './utils';

const db = admin.firestore();

/**
 * AGENTIC WORKFLOW #2: AI Chat with Distress Detection
 * 
 * Flow:
 * 1. User sends chat message
 * 2. AI analyzes emotional state
 * 3. If distress detected (level >= 7), automatically prepare emergency alert
 * 4. Frontend shows confirmation popup
 * 5. If user confirms or no response in 30s, trigger emergency contacts
 */
export const handleAIChat = functions.https.onRequest(async (req, res) => {
  // Enable CORS
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  const { userId, message } = req.body;

  if (!userId || !message) {
    res.status(400).json({ error: 'Missing userId or message' });
    return;
  }

  try {
    console.log(`💬 Chat request from user: ${userId}`);
    console.log(`📝 Message: ${message}`);

    // Get user profile
    const userDoc = await db.collection('users').doc(userId)
      .collection('profile').doc('info').get();
    
    const userName = userDoc.data()?.displayName || 'User';
    const userAge = userDoc.data()?.age || 'Unknown';

    // Get medical conditions
    const medicalDocs = await db.collection('users').doc(userId)
      .collection('medicalDocs')
      .where('status', '==', 'completed')
      .limit(5)
      .get();

    const conditions: string[] = [];
    medicalDocs.forEach(doc => {
      const analysis = doc.data().aiAnalysis;
      if (analysis?.diseases) {
        conditions.push(...analysis.diseases.map((d: any) => d.name));
      }
    });

    // Get recent chat history
    const chatHistory = await db.collection('users').doc(userId)
      .collection('chatHistory').doc('current')
      .collection('messages')
      .orderBy('timestamp', 'desc')
      .limit(10)
      .get();

    const recentMessages = chatHistory.docs.reverse().map(doc => {
      const data = doc.data();
      return `${data.sender === 'user' ? 'User' : 'AI'}: ${data.content}`;
    }).join('\n');

    // AI Analysis with Gemini
    const genAI = new GoogleGenerativeAI(getConfig('gemini.api_key'));
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are LifeLine, a compassionate AI health companion for elderly Pakistani patients.

USER PROFILE:
- Name: ${userName}
- Age: ${userAge}
- Medical Conditions: ${conditions.join(', ') || 'None listed'}

RECENT CONVERSATION:
${recentMessages || 'This is the start of conversation'}

USER'S NEW MESSAGE: "${message}"

YOUR ROLE:
1. Respond with genuine empathy and warmth (2-4 sentences max)
2. Use mix of Urdu and English (Romanized Urdu: "Aap kaise hain?", "Fikar mat karo")
3. Be culturally sensitive (use "Assalam-o-Alaikum", respect Pakistani values)
4. Never diagnose - suggest consulting doctor for medical issues
5. Encourage healthy behaviors gently

CRITICAL: DETECT DISTRESS
Look for these keywords and context:
- Pain/Emergency: "dard", "pain", "takleef", "help", "madad", "emergency"
- Heart/Chest: "chest", "seena", "dil", "heart", "dil ka daura"
- Breathing: "saans", "breath", "suffocate", "گھٹن"
- Mental: "udaas", "sad", "akela", "lonely", "marna", "suicide", "کوئی نہیں"
- Severity: "bohot", "very", "zyada", "extreme", "unbearable", "نہیں سہا جاتا"

DISTRESS LEVEL SCALE:
0-2: Normal conversation
3-4: User seems slightly worried/sad
5-6: Moderate concern (loneliness, minor pain)
7-8: High concern (severe pain, extreme sadness, suicidal thoughts)
9-10: CRITICAL EMERGENCY (chest pain, can't breathe, immediate danger)

Return ONLY valid JSON (no markdown):
{
  "response": "Your empathetic message in Urdu/English mix",
  "emotionalState": "happy" | "neutral" | "sad" | "anxious" | "distressed" | "lonely" | "emergency",
  "distressLevel": 0-10,
  "triggerWords": ["word1", "word2"] or [],
  "suggestedAction": "notify_contacts" | "suggest_doctor" | "breathing_exercise" | "continue_chat" | "call_emergency" | null,
  "reasoning": "Brief explanation of your assessment"
}`;

    const aiResult = await model.generateContent(prompt);
    const response = await aiResult.response;
    let aiText = response.text();

    // Clean response
    aiText = aiText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const analysis = JSON.parse(aiText);

    console.log(`🤖 AI Response: ${analysis.response}`);
    console.log(`😟 Distress Level: ${analysis.distressLevel}/10`);
    console.log(`🏷️ Emotional State: ${analysis.emotionalState}`);

    // Log to emotional journal
    await db.collection('users').doc(userId)
      .collection('emotionalJournal').add({
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
        userMessage: message,
        aiResponse: analysis.response,
        emotionalState: analysis.emotionalState,
        distressLevel: analysis.distressLevel,
        triggerWords: analysis.triggerWords || []
      });

    // If high distress, create emergency event (pending confirmation)
    if (analysis.distressLevel >= 7) {
      console.log('⚠️ HIGH DISTRESS DETECTED - Creating emergency event');
      
      await db.collection('users').doc(userId)
        .collection('emergencyEvents').add({
          triggeredBy: 'ai_chat',
          detectedAt: admin.firestore.FieldValue.serverTimestamp(),
          userMessage: message,
          aiAnalysis: analysis.response,
          distressLevel: analysis.distressLevel,
          triggerWords: analysis.triggerWords,
          emotionalState: analysis.emotionalState,
          status: 'pending_confirmation',
          confirmedAt: null
        });
    }

    // Return response
    res.status(200).json({
      response: analysis.response,
      emotionalState: analysis.emotionalState,
      distressLevel: analysis.distressLevel,
      triggerWords: analysis.triggerWords || [],
      suggestedAction: analysis.suggestedAction
    });

  } catch (error: any) {
    console.error('❌ Chat error:', error);
    
    res.status(500).json({
      response: "Maaf kijiye, kuch technical issue hai. Kya aap thodi der baad dobara try kar sakte hain?",
      emotionalState: "neutral",
      distressLevel: 0,
      error: error.message
    });
  }
});

/**
 * AGENTIC WORKFLOW #3: Emergency Alert System
 * 
 * Triggered when:
 * 1. User presses emergency button
 * 2. AI detects high distress and user confirms
 * 3. No response to distress popup in 30 seconds
 */
export const triggerEmergencyAlert = functions.https.onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  const { userId, triggeredBy, userMessage, aiAnalysis, location } = req.body;

  if (!userId) {
    res.status(400).json({ error: 'Missing userId' });
    return;
  }

  try {
    console.log(`🚨 EMERGENCY ALERT triggered for user: ${userId}`);
    console.log(`📍 Triggered by: ${triggeredBy}`);

    // Get user info
    const userDoc = await db.collection('users').doc(userId)
      .collection('profile').doc('info').get();
    
    const userName = userDoc.data()?.displayName || 'User';
    const userPhone = userDoc.data()?.phone || 'Not available';

    // Get emergency contacts
    const contactsSnapshot = await db.collection('users').doc(userId)
      .collection('emergencyContacts')
      .get();

    if (contactsSnapshot.empty) {
      console.log('⚠️ No emergency contacts found');
      res.status(200).json({
        success: false,
        message: 'No emergency contacts configured'
      });
      return;
    }

    console.log(`📞 Found ${contactsSnapshot.size} emergency contacts`);

    // Create emergency event
    const eventRef = await db.collection('users').doc(userId)
      .collection('emergencyEvents').add({
        triggeredBy: triggeredBy,
        triggeredAt: admin.firestore.FieldValue.serverTimestamp(),
        userMessage: userMessage || null,
        aiAnalysis: aiAnalysis || null,
        location: location || null,
        status: 'alerted',
        contactsNotified: contactsSnapshot.size,
        resolvedAt: null
      });

    const eventId = eventRef.id;

    // Send alerts to all contacts
    const alertPromises = [];

    for (const contactDoc of contactsSnapshot.docs) {
      const contact = contactDoc.data();
      
      // SMS Alert
      if (contact.phone) {
        const smsMessage = `🚨 EMERGENCY ALERT

${userName} needs immediate help!

${userMessage ? `They said: "${userMessage}"` : 'Emergency button pressed'}

${location?.address ? `Location: ${location.address}` : ''}

Time: ${new Date().toLocaleString('en-PK')}

Please contact them at: ${userPhone}

If you cannot reach them, consider calling emergency services (1122).

- LifeLine Health Companion`;

        alertPromises.push(sendSMS(contact.phone, smsMessage));
      }

      // Email Alert
      if (contact.email) {
        const emailHtml = `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #F44336 0%, #E91E63 100%); padding: 30px; text-align: center;">
    <h1 style="color: white; margin: 0; font-size: 32px;">🚨 EMERGENCY ALERT</h1>
  </div>
  
  <div style="padding: 30px; background: #f5f5f5;">
    <h2 style="color: #F44336; margin-top: 0;">${userName} needs immediate help!</h2>
    
    ${userMessage ? `
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #F44336;">
      <p style="margin: 0;"><strong>They said:</strong></p>
      <p style="font-style: italic; color: #555; margin: 10px 0 0 0;">"${userMessage}"</p>
    </div>
    ` : ''}
    
    ${aiAnalysis ? `
    <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
      <p style="margin: 0;"><strong>AI Analysis:</strong></p>
      <p style="color: #856404; margin: 10px 0 0 0;">${aiAnalysis}</p>
    </div>
    ` : ''}
    
    <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
      <p style="margin: 0 0 10px 0;"><strong>⏰ Time:</strong> ${new Date().toLocaleString('en-PK')}</p>
      ${location?.address ? `<p style="margin: 0 0 10px 0;"><strong>📍 Location:</strong> ${location.address}</p>` : ''}
      <p style="margin: 0;"><strong>📞 Contact:</strong> <a href="tel:${userPhone}" style="color: #F44336; font-size: 18px; font-weight: bold;">${userPhone}</a></p>
    </div>
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="tel:${userPhone}" style="display: inline-block; background: #F44336; color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; font-size: 18px; font-weight: bold;">📞 Call ${userName} Now</a>
    </div>
    
    <div style="background: #ffebee; padding: 15px; border-radius: 8px; text-align: center;">
      <p style="margin: 0; color: #c62828; font-weight: bold;">If you cannot reach them, please call emergency services:</p>
      <p style="margin: 10px 0 0 0; font-size: 24px; color: #F44336; font-weight: bold;">📞 1122 (Pakistan Emergency)</p>
    </div>
  </div>
  
  <div style="background: #333; color: white; padding: 20px; text-align: center; font-size: 12px;">
    <p style="margin: 0;">This is an automated emergency alert from LifeLine AI Health Companion</p>
    <p style="margin: 5px 0 0 0; opacity: 0.7;">Powered by Firebase & Gemini AI</p>
  </div>
</div>`;

        alertPromises.push(
          sendEmail(
            contact.email,
            `🚨 URGENT: ${userName} Emergency Alert`,
            emailHtml
          )
        );
      }

      // Log notification
      await db.collection('users').doc(userId)
        .collection('emergencyEvents').doc(eventId)
        .collection('notifications').add({
          contactId: contactDoc.id,
          contactName: contact.name,
          channels: {
            sms: !!contact.phone,
            email: !!contact.email
          },
          sentAt: admin.firestore.FieldValue.serverTimestamp()
        });
    }

    // Wait for all alerts to send
    await Promise.allSettled(alertPromises);

    console.log('✅ Emergency alerts sent');

    // Notify user
    const tokensSnapshot = await db.collection('users').doc(userId)
      .collection('fcmTokens').get();
    
    const tokens = tokensSnapshot.docs.map(doc => doc.data().token);
    
    if (tokens.length > 0) {
      await admin.messaging().sendToDevice(tokens, {
        notification: {
          title: '🚨 Emergency Alert Sent',
          body: `${contactsSnapshot.size} contacts have been notified. Help is on the way.`,
          sound: 'default',
          priority: 'high'
        },
        data: {
          type: 'emergency_alert_sent',
          eventId: eventId
        }
      });
    }

    res.status(200).json({
      success: true,
      eventId: eventId,
      contactsNotified: contactsSnapshot.size,
      message: 'Emergency contacts have been alerted'
    });

  } catch (error: any) {
    console.error('❌ Emergency alert error:', error);
    
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});