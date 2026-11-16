Implement a Diagnosis History feature in my existing PRJ-17 Plant Disease Prediction and Advisory System.

IMPORTANT: PostgreSQL migration is already completed. The application currently uses PostgreSQL with psycopg2 and ThreadedConnectionPool.

OBJECTIVE:
Allow authenticated farmers to view their previous plant disease predictions.

PHASE 1 — INSPECT EXISTING IMPLEMENTATION

Inspect:
- backend/app/db/database.py
- backend/app/api/v1/endpoints/
- backend/app/api/deps.py
- Disease prediction endpoint
- Decision Agent output
- Existing React diagnosis results page
- Existing frontend API services

Understand the actual prediction response structure before implementing anything.

PHASE 2 — POSTGRESQL TABLE

Create a diagnosis_history table with:

- id: SERIAL PRIMARY KEY
- farmer_id: INTEGER NOT NULL REFERENCES farmers(id)
- crop_name: VARCHAR(100)
- disease_name: VARCHAR(255)
- confidence: FLOAT
- prediction_result: VARCHAR(30)
- image_count: INTEGER DEFAULT 1
- preferred_language: VARCHAR(10) DEFAULT 'en'
- created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

Add indexes for farmer_id and created_at.

Use the existing PostgreSQL connection pool.

PHASE 3 — SAVE PREDICTION HISTORY

After a successful disease prediction:

1. Identify the authenticated farmer using the existing JWT dependency.
2. Extract the actual prediction result from the existing pipeline.
3. Save the farmer ID, crop, disease, confidence, result type, image count and language.
4. Return the existing prediction response without breaking its format.
5. Ensure failed predictions are not saved as successful diagnoses.
6. Do not save raw uploaded images or sensitive information.

Ensure that multi-image predictions are recorded correctly without creating duplicate records for each image.

PHASE 4 — HISTORY API

Implement:

GET /api/v1/disease/history

Requirements:
- Require valid JWT authentication.
- Return only the currently authenticated farmer's records.
- Sort newest first.
- Support pagination using limit and offset.
- Return useful empty-state responses.
- Never allow one farmer to access another farmer's history.

PHASE 5 — FRONTEND

Add a farmer-facing page or section called "My Diagnosis History".

Display:
- Crop name
- Disease name
- Confidence percentage
- Healthy/Diseased status
- Number of images
- Diagnosis date

Requirements:
- Match the existing dark UI design.
- Support English and Kannada.
- Show loading, error and empty states.
- Add pagination if required.
- Make the page responsive.
- Add navigation from the farmer dashboard or profile.

Do not redesign unrelated pages.

PHASE 6 — TESTING

Test:
1. Database table creation.
2. Saving a successful prediction.
3. Retrieving history.
4. Empty history.
5. Pagination.
6. Authentication enforcement.
7. Farmer data isolation.
8. Multi-image prediction history.
9. Existing registration and login.
10. Existing disease prediction pipeline.
11. Interactive Q&A.
12. Frontend production build.

Do not claim tests passed without actual execution results.

SAFETY:
- Preserve existing farmer records.
- Preserve SQLite backup.
- Do not modify trained model weights.
- Do not change the seven approved project components.
- Do not introduce additional AI agents.
- Do not expose credentials.
- Do not commit .env.
- Do not break existing APIs.

FINAL REPORT:
Provide database changes, files modified, API details, frontend changes, test results and remaining issues.

Implement this feature within the existing project architecture.