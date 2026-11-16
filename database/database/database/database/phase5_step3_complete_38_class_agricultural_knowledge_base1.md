PROJECT: PRJ-17 – A Multilingual AI-Powered Agricultural Support System

PHASE 5 – STEP 3:
Complete 38-Class Multilingual Agricultural Knowledge Base Integration.

OBJECTIVE:
Expand the existing agricultural knowledge base to cover all 38 classes in the PlantVillage dataset.

IMPORTANT:
Before implementation, inspect:
- Project_Detail_final.docx
- datasets/metadata/class_to_idx.json
- agents/knowledge_base/curated_advisory_kb.py
- agents/knowledge_base/kannada_advisory_kb.py
- agents/advisory_agent.py
- Existing Interactive Agricultural Q&A implementation.

Do not redesign the architecture or modify the trained EfficientNet-B0 model.

--------------------------------------------------
1. ALL 38 PLANTVILLAGE CLASSES
--------------------------------------------------

Use datasets/metadata/class_to_idx.json as the single source of truth.

Cover every one of the 38 classes, including healthy classes.

Do not manually assume or invent class names.

Verify:
- Exactly 38 classes are represented.
- Every class has a unique canonical key.
- No class is missing.
- No duplicate class entries exist.

--------------------------------------------------
2. AGRICULTURAL INFORMATION FOR EACH CLASS
--------------------------------------------------

Where reliable information is available, provide:

A. Crop name
B. Disease name or healthy status
C. Disease-causing pathogen
D. Main symptoms
E. Possible causes and favorable conditions
F. How the disease spreads
G. Cultural management
H. Organic and biological management
I. Prevention methods
J. When to contact KVK or an agricultural expert

For healthy classes, explain:
- What healthy leaves normally look like.
- Basic crop care.
- Prevention and monitoring practices.

Do not force disease information onto healthy classes.

--------------------------------------------------
3. TRUSTWORTHY AGRICULTURAL SOURCES
--------------------------------------------------

Use reliable sources such as:
- ICAR
- State Agricultural Universities
- Krishi Vigyan Kendra (KVK)
- Government agricultural extension publications
- Reputable university agricultural extension services.

For every disease entry:
- Record the source institution.
- Record the source title.
- Record the source URL.
- Record the date accessed.
- Identify which recommendations are supported by the source.

Never invent source references.

If reliable information cannot be found, mark that particular field as:
"Verified information unavailable".

Do not describe unverified content as scientifically confirmed.

--------------------------------------------------
4. ENGLISH AND KANNADA
--------------------------------------------------

Provide English and Kannada advisory information for all 38 classes.

Requirements:
- Natural Kannada agricultural terminology.
- Accurate disease names.
- Understandable explanations for farmers.
- No English/Kannada mixing unless a technical term needs clarification.
- Preserve the existing main language selector.

If a Kannada translation is not verified, clearly mark it for review rather than inventing technical meaning.

--------------------------------------------------
5. KNOWLEDGE BASE INTEGRATION
--------------------------------------------------

Integrate the new entries with the existing:
- Advisory Agent.
- English curated knowledge base.
- Kannada knowledge base.
- Disease-label normalization.
- Interactive Q&A endpoint.

The chatbot must automatically identify the detected disease from the latest diagnosis context.

Examples:

Detected disease: Tomato___Early_blight

Question:
"What causes this disease?"

Answer:
Provide Tomato Early Blight-specific information.

Detected disease: Pepper,_bell___Bacterial_spot

Question:
"How can I control this disease?"

Answer:
Provide Pepper Bacterial Spot-specific information.

Do not use generic fallback when verified disease-specific information exists.

--------------------------------------------------
6. QUESTION INTENT CLASSIFICATION
--------------------------------------------------

Test the following question types:

- What causes this disease?
- What are the symptoms?
- How does it spread?
- How can I control this disease?
- What organic remedies can I use?
- How can I prevent it?
- When should I contact a KVK expert?
- What pesticide should I spray?

Ensure every question is routed to the correct topic.

--------------------------------------------------
7. AGRICULTURAL SAFETY
--------------------------------------------------

This is extremely important.

- Never invent pesticide names or dosages.
- Never recommend unverified chemical treatments.
- Do not guarantee disease cures.
- Clearly distinguish general guidance from disease-specific verified guidance.
- Recommend local KVK or agricultural expert consultation when appropriate.
- Do not claim a disease is confirmed solely from an AI image prediction.

--------------------------------------------------
8. CHATBOT USER EXPERIENCE
--------------------------------------------------

Preserve the existing interactive chat interface.

The farmer must be able to:
- View detected crop and disease.
- Ask follow-up questions.
- Receive context-aware answers.
- Ask questions in Kannada or English.
- Listen to answers using the existing voice assistant.
- Continue asking questions without repeating the image upload.

Do not create an eighth AI agent.

--------------------------------------------------
9. TESTING
--------------------------------------------------

Create automated tests to verify:

1. All 38 PlantVillage classes exist in the knowledge base.
2. No duplicate class keys.
3. English entries are available.
4. Kannada entries are available or explicitly marked for review.
5. Healthy classes are handled correctly.
6. Disease-name normalization works.
7. Question classification works.
8. Diagnosis context is correctly passed.
9. Unknown disease fallback works.
10. Pesticide dosage safety works.
11. JWT authentication remains active.
12. Existing disease detection and voice features still work.

Test all 38 classes programmatically.

Also manually test representative diseases from different crops.

--------------------------------------------------
10. DOCUMENTATION
--------------------------------------------------

Create:

database/phase5_step3_complete_38_class_agricultural_knowledge_base.md

Include:
- All 38 class names.
- Crop-wise class distribution.
- Knowledge base coverage statistics.
- English coverage.
- Kannada coverage.
- Verified source references.
- Missing or unverified information.
- Files created and modified.
- Test results.
- Known limitations.
- Manual demonstration instructions.

--------------------------------------------------
11. IMPORTANT RESTRICTIONS
--------------------------------------------------

Do not:
- Retrain EfficientNet-B0.
- Modify PlantVillage dataset files.
- Change model architecture.
- Create additional AI agents.
- Remove authentication.
- Break the existing voice assistant.
- Remove the interactive Q&A feature.
- Start Phase 6 automatically.

Preserve the existing seven-component architecture.

FINAL REQUIREMENT:

After implementation, provide a clear report showing actual coverage for all 38 classes.

Do not claim 100% verified agricultural coverage merely because 38 class keys exist.

Separate:
1. Class registration coverage.
2. English information coverage.
3. Kannada information coverage.
4. Source-verified information coverage.

Stop after completing this step and wait for review.