PRJ-17 Phase 3 Step 5 – Kannada Translation Verification

The Kannada API test revealed partial translation.

Currently:
- Section headings are translated into Kannada.
- Safety notice is translated.
- Crop and disease names remain in English.
- Advisory descriptions and recommendations remain in English.

Please inspect the existing Translation Layer and fix incomplete Kannada localization.

Requirements:
1. Translate crop names into Kannada.
2. Translate disease names into Kannada.
3. Translate symptoms into Kannada.
4. Translate cultural management recommendations into Kannada.
5. Translate organic and biological methods into Kannada.
6. Translate preventative measures into Kannada.
7. Translate expert guidance into Kannada.
8. Preserve the original English response when language=en.
9. Do not modify disease predictions or confidence scores.
10. Do not add new agents.
11. Preserve the approved seven-component architecture.
12. Add tests for both Kannada and English responses.

First inspect the existing implementation and provide a correction plan. Do not modify files until the plan is presented.