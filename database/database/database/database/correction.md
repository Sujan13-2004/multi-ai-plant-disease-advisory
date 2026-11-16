PROJECT: PRJ-17 – A Multilingual AI-Powered Agricultural Support System

TASK: Improve Phase 5 – Step 2 Interactive Agricultural Q&A Response Formatting.

OBJECTIVE:
Make Advisory Agent responses short, clear, well-organized and easy for farmers to understand.

1. REMOVE DUPLICATE RECOMMENDATIONS
- Identify repeated sentences and recommendations.
- Avoid repeating the same advice in different words.
- Remove redundant information before displaying the answer.

2. USE CLEAR HEADINGS

Organize answers using relevant headings:

**Management**
Practical steps to manage the detected disease.

**Prevention**
Methods to prevent the disease from spreading or occurring again.

**Organic / Biological Methods**
Verified organic or biological management options, when available.

**Expert Guidance**
When the farmer should contact a KVK or agricultural expert.

**Important Safety**
Include relevant agricultural safety warnings.

Only show headings relevant to the farmer's question. Do not display unnecessary empty sections.

3. USE NUMBERED POINTS
- Present recommendations as numbered steps.
- Keep each point short and understandable.
- Use simple English suitable for farmers.
- Use natural, easy-to-understand Kannada when Kannada is selected.

4. CONTEXT-AWARE ANSWERS
Always use the latest disease diagnosis context.

Example:

Detected Crop: Potato
Detected Disease: Early Blight
Confidence: 89.2%

Farmer Question:
"How can I control this disease?"

Expected response format:

Management:

1. Remove heavily infected lower leaves.
2. Avoid overhead watering. Prefer drip irrigation.
3. Maintain proper spacing and field sanitation.
4. Follow balanced crop nutrition.

Prevention:

1. Use healthy planting material.
2. Remove infected plant debris.
3. Monitor plants regularly.

Expert Guidance:

Contact your local KVK if symptoms continue to spread or you are unsure about the disease.

IMPORTANT:
The above is only an example of formatting. Retrieve actual recommendations from the existing verified knowledge base for each disease.

5. RESPONSE LENGTH
- Prefer 3–6 useful points for normal questions.
- Avoid unnecessarily long paragraphs.
- Do not remove important safety information.
- If verified information is unavailable, clearly explain this limitation.

6. KANNADA AND ENGLISH
- Preserve the existing master language selector.
- English questions should receive English answers.
- Kannada questions should receive Kannada answers.
- Maintain the same structured formatting in both languages.

7. AGRICULTURAL SAFETY
- Do not invent pesticide names or dosages.
- Do not add unsupported treatment recommendations.
- Do not guarantee disease cures.
- Preserve KVK consultation guidance.

8. FRONTEND PRESENTATION
Improve the chat answer display:
- Clear section headings.
- Proper numbered lists.
- Good spacing between sections.
- Readable font size.
- Mobile-friendly layout.
- Preserve the existing Listen button.
- Ensure voice output reads the formatted answer naturally without reading unnecessary formatting symbols.

9. TESTING
Test:
- Potato Early Blight.
- Tomato Early Blight.
- Pepper Bacterial Spot.
- Strawberry Leaf Scorch.
- At least one healthy plant class.
- English responses.
- Kannada responses.
- Duplicate recommendation removal.
- Voice reading.
- Existing authentication and Q&A functionality.

10. PROJECT PRESERVATION
Do not:
- Modify EfficientNet-B0.
- Retrain the model.
- Change the seven-component architecture.
- Create another AI agent.
- Remove the 38-class knowledge base.
- Break authentication or voice assistance.

DOCUMENTATION:
Update:

database/phase5_step2_post_diagnosis_interactive_qa.md

Include implementation details and test results.

Complete this task and provide a final implementation report. Do not start another phase automatically.