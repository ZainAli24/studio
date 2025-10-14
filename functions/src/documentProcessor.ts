import * as functions from "firebase-functions/v2";
import * as admin from "firebase-admin";
import vision from "@google-cloud/vision";
import {GoogleGenerativeAI} from "@google/generative-ai";
import {getConfig} from "./utils";
import {StorageEvent} from "firebase-functions/v2/storage";

// Initialize clients
const visionClient = new vision.ImageAnnotatorClient();
const db = admin.firestore();

/**
 * AGENTIC WORKFLOW #1: Document Processing (GEN 2)
 *
 * Flow:
 * 1. User uploads document to Cloud Storage
 * 2. This function automatically triggers
 * 3. OCR extracts text (Google Cloud Vision)
 * 4. AI analyzes text (Gemini)
 * 5. Auto-creates medications in Firestore
 * 6. Auto-creates appointments in Firestore
 * 7. Sends notification to user
 *
 * NO MANUAL INTERVENTION NEEDED!
 */
export const documentProcessor = functions.storage.onObjectFinalized(
  {
    region: "us-central1",
    memory: "2GiB",
    timeoutSeconds: 540,
    maxInstances: 10,
  },
  async (event: StorageEvent) => {
    const object = event.data;
    
    if (!object.name) {
      console.log("File name is not available.");
      return null;
    }
    const filePath = object.name;

    // Only process medical documents
    if (!filePath.startsWith("medical-documents/")) {
      console.log("⏭️  Skipping non-medical document");
      return null;
    }

    // Extract user ID from path: medical-documents/{uid}/{filename}
    const pathParts = filePath.split("/");
    if (pathParts.length < 3) {
      console.error("❌ Invalid path structure");
      return null;
    }
    
    const uid = pathParts[1];
    const fileName = pathParts[2];

    console.log(`🔍 Processing document for user: ${uid}`);
    console.log(`📄 File: ${fileName}`);

    let docId: string | null = null;

    try {
      // STEP 1: Find document in Firestore
      const docsSnapshot = await db
        .collection("users").doc(uid)
        .collection("medicalDocs")
        .where("fileName", "==", fileName)
        .limit(1)
        .get();

      if (docsSnapshot.empty) {
        console.error("❌ Document not found in Firestore");
        return null;
      }

      docId = docsSnapshot.docs[0].id;
      console.log(`✅ Found document in Firestore: ${docId}`);

      // Update status to processing
      await db.collection("users").doc(uid)
        .collection("medicalDocs").doc(docId)
        .update({
          status: "processing",
          processingStartedAt: admin.firestore.FieldValue.serverTimestamp(),
        });

      // STEP 2: Download file from Cloud Storage
      const bucket = admin.storage().bucket(object.bucket);
      const file = bucket.file(filePath);
      const [fileBuffer] = await file.download();
      console.log(`✅ Downloaded file: ${fileBuffer.length} bytes`);

      // STEP 3: OCR - Extract text using Google Cloud Vision
      console.log("🔍 Running OCR...");
      const [result] = await visionClient.textDetection(fileBuffer);
      const extractedText = result.fullTextAnnotation?.text || "";

      if (!extractedText) {
        throw new Error("No text extracted from document");
      }

      console.log(`✅ OCR Complete: ${extractedText.length} characters extracted`);

      // STEP 4: AI Analysis using Gemini
      console.log("🤖 Analyzing with Gemini AI...");

      const genAI = new GoogleGenerativeAI(getConfig("gemini.api_key"));
      const model = genAI.getGenerativeModel({model: "gemini-1.5-flash"});

      const prompt = "You are a medical AI assistant analyzing a Pakistani " +
        "prescription or medical report.\n\n" +
        `DOCUMENT TEXT:\n${extractedText}\n\n` +
        "TASK: Extract structured medical information.\n\n" +
        "IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks, " +
        "no explanations.\n\n" +
        "JSON STRUCTURE:\n" +
        "{\n" +
        "  \"documentType\": \"prescription\" | \"lab_report\" | \"x_ray\" | " +
        "\"discharge_summary\" | \"other\",\n" +
        "  \"patientName\": \"string or null\",\n" +
        "  \"documentDate\": \"YYYY-MM-DD or null\",\n" +
        "  \"diseases\": [\n" +
        "    {\n" +
        "      \"name\": \"disease name\",\n" +
        "      \"severity\": \"mild\" | \"moderate\" | \"severe\"\n" +
        "    }\n" +
        "  ],\n" +
        "  \"medications\": [\n" +
        "    {\n" +
        "      \"name\": \"medicine name\",\n" +
        "      \"dosage\": \"e.g., 500mg\",\n" +
        "      \"frequency\": \"e.g., twice daily, three times daily\",\n" +
        "      \"duration\": \"e.g., 7 days, 2 weeks\"\n" +
        "    }\n" +
        "  ],\n" +
        "  \"appointments\": [\n" +
        "    {\n" +
        "      \"doctorName\": \"doctor name\",\n" +
        "      \"specialty\": \"e.g., Cardiologist\",\n" +
        "      \"dateTime\": \"YYYY-MM-DD HH:MM\",\n" +
        "      \"location\": \"hospital/clinic name\"\n" +
        "    }\n" +
        "  ],\n" +
        "  \"testResults\": [\n" +
        "    {\n" +
        "      \"testName\": \"test name\",\n" +
        "      \"value\": \"result value\",\n" +
        "      \"unit\": \"measurement unit\",\n" +
        "      \"normalRange\": \"normal range\",\n" +
        "      \"status\": \"normal\" | \"abnormal\"\n" +
        "    }\n" +
        "  ],\n" +
        "  \"doctorInfo\": {\n" +
        "    \"name\": \"string or null\",\n" +
        "    \"specialty\": \"string or null\",\n" +
        "    \"hospital\": \"string or null\"\n" +
        "  },\n" +
        "  \"criticalFindings\": [\"array of critical findings\"],\n" +
        "  \"summary\": \"2-3 sentence summary in simple English\"\n" +
        "}\n\n" +
        "GUIDELINES:\n" +
        "- Be accurate with medication names and dosages.\n" +
        "- Extract exact frequencies (once/twice/three times daily).\n" +
        "- If information is missing, use null.\n" +
        "- For Pakistani context: Common medicines include Panadol, " +
        "Augmentin, Brufen, etc.\n" +
        "- Common specialties: General Physician, Cardiologist, Diabetologist, etc.";

      const aiResult = await model.generateContent(prompt);
      const response = await aiResult.response;
      let aiText = response.text();

      // Clean response (remove markdown if present)
      aiText = aiText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

      const aiAnalysis = JSON.parse(aiText);
      const medicationsCount = aiAnalysis.medications?.length || 0;
      const appointmentsCount = aiAnalysis.appointments?.length || 0;
      console.log("✅ AI Analysis complete");
      console.log(`📊 Found: ${medicationsCount} medications, ` +
        `${appointmentsCount} appointments`);

      // STEP 5: Save results to Firestore
      await db.collection("users").doc(uid)
        .collection("medicalDocs").doc(docId)
        .update({
          extractedText: extractedText.substring(0, 10000), // Limit size
          aiAnalysis: aiAnalysis,
          processedAt: admin.firestore.FieldValue.serverTimestamp(),
          status: "completed",
        });

      console.log("✅ Saved analysis to Firestore");

      // STEP 6: AGENTIC! Auto-create Medications
      if (aiAnalysis.medications && aiAnalysis.medications.length > 0) {
        console.log(`💊 Auto-creating ${aiAnalysis.medications.length} ` +
          "medications...");

        const batch = db.batch();

        for (const med of aiAnalysis.medications) {
          const medRef = db.collection("users").doc(uid)
            .collection("medications").doc();

          // Parse frequency to reminder times
          let reminderTimes = ["09:00"];
          const freq = med.frequency.toLowerCase();

          if (freq.includes("twice") || freq.includes("2")) {
            reminderTimes = ["09:00", "21:00"];
          } else if (freq.includes("three") || freq.includes("thrice") ||
            freq.includes("3")) {
            reminderTimes = ["09:00", "14:00", "21:00"];
          } else if (freq.includes("four") || freq.includes("4")) {
            reminderTimes = ["08:00", "12:00", "16:00", "20:00"];
          }

          batch.set(medRef, {
            name: med.name,
            dosage: med.dosage,
            frequency: med.frequency,
            reminderTimes: reminderTimes,
            startDate: admin.firestore.FieldValue.serverTimestamp(),
            duration: med.duration || "Until doctor advises",
            active: true,
            createdFrom: docId,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
        }

        await batch.commit();
        console.log(`✅ Created ${aiAnalysis.medications.length} medications`);
      }

      // STEP 7: AGENTIC! Auto-create Appointments
      if (aiAnalysis.appointments && aiAnalysis.appointments.length > 0) {
        console.log(`📅 Auto-creating ${aiAnalysis.appointments.length} ` +
          "appointments...");

        const batch = db.batch();

        for (const apt of aiAnalysis.appointments) {
          const aptRef = db.collection("users").doc(uid)
            .collection("appointments").doc();

          try {
            // Parse date
            const aptDate = admin.firestore.Timestamp.fromDate(new Date(apt.dateTime));

            batch.set(aptRef, {
              doctorName: apt.doctorName,
              specialty: apt.specialty,
              dateTime: aptDate,
              location: apt.location,
              status: "scheduled",
              reminderBefore: ["1day", "1hour"],
              notes: "",
              createdFrom: docId,
              createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });
          } catch (e) {
            console.error(`⚠️ Invalid appointment date: ${apt.dateTime}`);
          }
        }

        await batch.commit();
        console.log(`✅ Created ${aiAnalysis.appointments.length} appointments`);
      }

      // STEP 8: Send Push Notification to User (GEN 2 Compatible)
      const tokensSnapshot = await db.collection("users").doc(uid)
        .collection("fcmTokens").get();

      const tokens = tokensSnapshot.docs
        .map((doc) => doc.data().token)
        .filter((token): token is string => Boolean(token));

      if (tokens.length > 0) {
        const body = `Found ${medicationsCount} medicines and ` +
          `${appointmentsCount} appointments`;
        
        await admin.messaging().sendEachForMulticast({
          tokens: tokens,
          notification: {
            title: "✅ Document Processed!",
            body: body,
          },
          data: {
            type: "document_processed",
            docId: docId || "",
            medicationsCount: String(medicationsCount),
            appointmentsCount: String(appointmentsCount),
          },
        });

        console.log("✅ Push notification sent");
      }

      console.log("🎉 Document processing complete!");
      return {success: true, docId: docId};
    } catch (error: unknown) {
      console.error("❌ Error processing document:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      
      // Update document status to failed
      if (docId) {
        await db.collection("users").doc(uid)
          .collection("medicalDocs").doc(docId)
          .update({
            status: "failed",
            error: errorMessage,
            processedAt: admin.firestore.FieldValue.serverTimestamp(),
          });
      }

      throw error; // Gen 2 prefers throwing errors
    }
  }
);