rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // 1. Global Safety Net: Default-deny catch-all
    match /{document=**} {
      allow read, write: if false;
    }
    
    // Reusable general helper functions
    function isSignedIn() {
      return request.auth != null;
    }
    
    function isValidId(id) {
      return id is string && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$');
    }
    
    function incoming() {
      return request.resource.data;
    }
    
    function existing() {
      return resource.data;
    }
    
    // Schema Validation for Link Entity
    function isValidLink(data) {
      return data.title is string && data.title.size() > 0 && data.title.size() <= 100
          && data.url is string && data.url.size() > 0 && data.url.size() <= 1000
          && (data.description == null || (data.description is string && data.description.size() <= 500))
          && (data.category == null || (data.category is string && data.category.size() <= 50))
          && (data.notes == null || (data.notes is string && data.notes.size() <= 2000))
          && data.pinned is bool
          && data.isPublic is bool
          && data.creatorEmail is string
          && data.creatorId is string
          && data.creatorId == request.auth.uid;
    }
    
    // 2. Rules for Links collection
    match /links/{linkId} {
      
      // Allow single document read:
      // - If the link is public (anyone can view)
      // - Or if the user is the authenticated creator
      allow get: if (existing().isPublic == true) || (isSignedIn() && existing().creatorId == request.auth.uid);
      
      // Allow list queries:
      // - If the query is requesting public links
      // - Or if the query is requesting the user's own links (enforces where clauses in client queries)
      allow list: if (resource.data.isPublic == true) || (isSignedIn() && resource.data.creatorId == request.auth.uid);
      
      // Allow creation:
      // - User must be signed in
      // - ID must be valid
      // - Creator ID must match signed-in user UID
      // - Payload must be schema-valid
      // - CreatedAt must be equal to server time
      allow create: if isSignedIn() 
                    && isValidId(linkId) 
                    && isValidLink(incoming())
                    && incoming().createdAt == request.time
                    && incoming().updatedAt == request.time;
      
      // Allow update:
      // - User must be signed in and be the creator
      // - Creator and Email are immutable
      // - Schema and types must be valid
      // - UpdatedAt must be equal to server time
      allow update: if isSignedIn()
                    && existing().creatorId == request.auth.uid
                    && incoming().creatorId == existing().creatorId
                    && incoming().creatorEmail == existing().creatorEmail
                    && incoming().createdAt == existing().createdAt
                    && isValidLink(incoming())
                    && incoming().updatedAt == request.time;
                    
      // Allow deletion:
      // - User must be signed in and be the creator
      allow delete: if isSignedIn() && existing().creatorId == request.auth.uid;
    }
    
    // 3. Rules for Settings collection (admin PIN config)
    match /settings/{settingId} {
      // Anyone can get the config to verify the PIN client-side
      allow get: if true;
      // Only authenticated users can write/update the PIN configuration
      allow write: if isSignedIn();
    }
  }
}
