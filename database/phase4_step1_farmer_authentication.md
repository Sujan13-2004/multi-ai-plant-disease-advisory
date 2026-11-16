We are continuing PRJ-17: Multi-AI Agent Architecture for Plant Disease Prediction and Advisory.

TASK: Implement Farmer Registration, Login and Logout.

IMPORTANT: First inspect the existing project architecture and database configuration. Reuse existing components wherever possible.

### 1. Registration
Create a farmer registration page with:
- Full name
- Email address
- Mobile number
- Password
- Confirm password
- Preferred language (English/Kannada)

Validate all fields and prevent duplicate email registrations.

### 2. Login
Create a login page with:
- Email address
- Password
- Login button
- Link to registration page

### 3. Security
- Hash passwords securely using bcrypt or Argon2.
- Use JWT authentication.
- Never store plain-text passwords.
- Protect authenticated API endpoints.
- Validate login credentials on the backend.
- Do not expose secret keys in frontend code.

### 4. Farmer Profile
After login, display:
- Farmer name
- Email
- Mobile number
- Preferred language
- Logout button

### 5. Database
Inspect the existing PostgreSQL configuration first.

Create the required farmer/user table only if it does not already exist.

Use environment variables for database credentials and JWT secrets.

### 6. Frontend
Integrate the login and registration pages into the existing React application.

Maintain the existing design and support English and Kannada.

### 7. Important restrictions
- Do not modify the trained EfficientNet-B0 model.
- Do not modify the seven-component AI architecture.
- Do not break existing image prediction functionality.
- Do not remove existing Overview, Phase 2 Results or Live Diagnosis pages.
- Do not introduce unnecessary dependencies.

### 8. Testing
Test:
- Successful registration
- Duplicate email rejection
- Successful login
- Incorrect password rejection
- Protected profile access
- Logout
- Existing disease prediction after login

First provide a short implementation plan based on the existing code. Then implement and test the feature.

Finally, provide a report listing modified files, API endpoints, database changes and test results.