Investigate and fix the farmer diagnosis history feature.

Current issue:
The "Own History Only" functionality is not working correctly on the farmer dashboard.

Expected behavior:
1. When Madan logs in, show only Madan's diagnosis history.
2. When Vinay logs in, show only Vinay's diagnosis history.
3. When Demo Agronomist logs in, show only Demo Agronomist's diagnosis history.
4. Never display another farmer's diagnosis records.

Please investigate:

1. Check the JWT token and logged-in farmer ID.
2. Check GET /api/v1/disease/history.
3. Verify that the backend obtains farmer_id from the authenticated JWT, not from a frontend parameter.
4. Verify that the PostgreSQL query filters records using the authenticated farmer_id.
5. Check React history page API calls and authentication token handling.
6. Check whether old cached history is being displayed after switching accounts.
7. Verify logout clears the previous user's session and data.
8. Test with Demo Agronomist, Vinay and Madan accounts.
9. Confirm that a farmer cannot access another farmer's history by changing URL parameters or API requests.

Do not delete existing records.
Do not insert fake history.
Do not change the database schema.
Do not weaken authentication.

After fixing, provide the exact files modified, test results, and manual verification steps.