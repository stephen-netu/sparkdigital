You're absolutely right! Public blog posting is a major feature that needs proper planning. Let me analyze the current system and spec this out properly.













# Public Blog Posting Feature Specification

## Current State Analysis ✅

**Auth System**: Better Auth with:
- Email/password login
- OAuth (GitHub, Google) 
- Session-based authentication
- Drizzle adapter for PostgreSQL

**Current Blog System**: 
- Admin-only posting via [/dashboard](cci:7://file:///Users/netu/Projects/sparkdigital/sparkdigital/src/routes/%28authenticated%29/dashboard:0:0-0:0)
- Full CRUD operations for authenticated users
- Markdown support with validation
- Draft/published states

---

## Proposed Public Blog Submission System

### 1. User Roles & Permissions
```
GUEST (unauthenticated)
├── Can view published posts
└── Can submit blog posts for review

USER (authenticated)  
├── Inherits guest permissions
├── Can edit own submitted posts
└── Can view status of own submissions

MODERATOR
├── Inherits user permissions  
├── Can review/approve/reject submissions
└── Can edit any submitted post

ADMIN
├── Full system access
└── Can manage user roles
```

### 2. Submission Workflow
```
Public Submission → Auto-Save Draft → 
Content Review → Approval/Rejection → 
Publish (if approved) or Feedback
```

### 3. Database Schema Changes
```sql
-- Add to existing post table
ALTER TABLE post ADD COLUMN status TEXT DEFAULT 'pending_review';
ALTER TABLE post ADD COLUMN submitted_by TEXT REFERENCES user(id);
ALTER TABLE post ADD COLUMN reviewed_by TEXT REFERENCES user(id);
ALTER TABLE post ADD COLUMN review_notes TEXT;
ALTER TABLE post ADD COLUMN submitted_at TIMESTAMP DEFAULT NOW();

-- New table for user roles
CREATE TABLE user_role (
  user_id TEXT PRIMARY KEY REFERENCES user(id),
  role TEXT NOT NULL DEFAULT 'user',
  granted_by TEXT REFERENCES user(id),
  granted_at TIMESTAMP DEFAULT NOW()
);
```

### 4. UI/UX Components Needed

**Public Blog Creation Page** (`/blog/submit`)
- Rich text editor (Markdown + preview)
- Guest vs authenticated user flows
- CAPTCHA integration
- Content guidelines display
- Real-time validation

**Moderation Dashboard** (`/admin/moderate`)
- Queue of pending submissions
- Quick approve/reject actions
- Bulk operations
- Review history

**User Submission Status** (`/dashboard/my-submissions`)
- Track own submissions
- Edit pending posts
- View review feedback

### 5. Content Moderation System

**Automated Checks**:
- Spam detection (AI/ML)
- Profanity filtering
- Link safety scanning
- Duplicate content detection

**Manual Review Process**:
- Moderator queue interface
- Approval/rejection with feedback
- Escalation system for borderline content
- Review audit trail

### 6. Security & Spam Prevention

**Technical Measures**:
- Rate limiting per IP/user
- CAPTCHA on submissions
- Email verification required for publishing
- Content length limits
- Suspicious activity monitoring

**Content Policies**:
- Clear submission guidelines
- Prohibited content categories
- Appeal process for rejected content
- Community reporting system

### 7. Implementation Phases

**Phase 1**: Basic submission system
- Public form with guest/auth flows
- Draft storage and basic validation
- Admin approval workflow

**Phase 2**: Moderation tools
- Moderator dashboard
- Bulk operations
- Review history

**Phase 3**: Advanced features
- Automated spam detection
- User reputation system
- Community moderation tools

---

## Key Considerations

**Legal**: Need content policy, privacy policy, terms of service

**Performance**: Caching for public blog listings, CDN for images

**SEO**: Proper meta tags, structured data for user-generated content

**Accessibility**: WCAG compliance for public forms

**Scalability**: Handle volume of public submissions efficiently

This is a substantial feature that transforms the site from a personal blog to a community platform. Should we prioritize specific phases or components?