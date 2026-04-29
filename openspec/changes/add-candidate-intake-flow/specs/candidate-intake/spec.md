## ADDED Requirements

### Requirement: Recruiter dashboard access to candidate creation
The system SHALL provide a visible entry point in the recruiter dashboard to create a new candidate.

#### Scenario: Recruiter sees the add candidate action
- **WHEN** the recruiter opens the main dashboard view
- **THEN** the UI shows a clearly visible action to start candidate creation

### Requirement: Candidate creation form fields and validation
The system SHALL provide a candidate creation form with required fields for first name, last name, email, and phone, plus optional fields for address, education, and work experience.

#### Scenario: Required field validation blocks invalid submission
- **WHEN** the recruiter submits the form with missing required fields or invalid email format
- **THEN** the UI and API reject the request and return validation errors

### Requirement: Candidate deduplication by rejection
The system MUST reject candidate creation when a candidate already exists with the same email or normalized phone number.

#### Scenario: Duplicate email is rejected
- **WHEN** a recruiter submits a candidate with an email that already exists in the system
- **THEN** the API returns a conflict response and no new candidate is created

#### Scenario: Duplicate phone is rejected
- **WHEN** a recruiter submits a candidate with a normalized phone that already exists in the system
- **THEN** the API returns a conflict response and no new candidate is created

### Requirement: Global email uniqueness
The system MUST enforce global uniqueness of candidate email at the persistence layer.

#### Scenario: Database constraint prevents duplicate email writes
- **WHEN** two create operations attempt to persist the same email
- **THEN** the database allows only one record and the duplicate operation fails

### Requirement: Optional CV upload with local storage
The system SHALL support optional CV upload during candidate creation and SHALL store accepted files in local filesystem storage.

#### Scenario: Candidate is created without CV
- **WHEN** the recruiter submits valid candidate data without attaching a CV
- **THEN** the candidate is created successfully

#### Scenario: Candidate is created with valid CV file
- **WHEN** the recruiter submits valid candidate data with a CV file in allowed format
- **THEN** the candidate is created and CV metadata is persisted with local file reference

### Requirement: CV file validation policy
The system MUST accept only CV files in PDF or DOCX formats and MUST reject files larger than 25 MB.

#### Scenario: File type not allowed
- **WHEN** the recruiter uploads a file that is not PDF or DOCX
- **THEN** the API rejects the request with a validation error

#### Scenario: File exceeds size limit
- **WHEN** the recruiter uploads a CV larger than 25 MB
- **THEN** the API rejects the request with a validation error

### Requirement: Education and experience catalogs accumulation
The system SHALL persist reusable education and work experience entries in dedicated catalog tables to support future reuse.

#### Scenario: New education value is accumulated
- **WHEN** a recruiter submits a candidate with an education value not present in the catalog
- **THEN** the system stores the value in the education catalog

#### Scenario: New experience value is accumulated
- **WHEN** a recruiter submits a candidate with a work experience value not present in the catalog
- **THEN** the system stores the value in the experience catalog

### Requirement: Basic autocomplete for education and experience
The system SHALL provide basic suggestion endpoints and UI autocomplete for education and work experience using accumulated catalog data.

#### Scenario: Suggestions shown while typing education
- **WHEN** the recruiter types text in the education input
- **THEN** the UI shows matching suggestions from accumulated education entries

#### Scenario: Suggestions shown while typing experience
- **WHEN** the recruiter types text in the work experience input
- **THEN** the UI shows matching suggestions from accumulated experience entries

### Requirement: Candidate creation feedback and error handling
The system SHALL display clear success confirmation after candidate creation and SHALL display user-friendly error messages for validation and server failures.

#### Scenario: Successful creation message is shown
- **WHEN** the candidate creation request completes successfully
- **THEN** the UI shows a confirmation that the candidate was added

#### Scenario: Server failure is communicated
- **WHEN** candidate creation fails due to server or connectivity issues
- **THEN** the UI shows a clear error message and allows retry

### Requirement: Baseline accessibility and compatibility
The candidate creation flow MUST provide baseline accessibility and run in modern web browsers on desktop and responsive layouts.

#### Scenario: Form is operable by keyboard
- **WHEN** a recruiter navigates the form without a mouse
- **THEN** all interactive elements are reachable and usable with keyboard navigation
