export type Role = 
  | 'MARKETING_EXECUTIVE'
  | 'MARKETING_MANAGER'
  | 'CEO'
  | 'OPERATIONS_DIRECTOR'
  | 'TENDER_OFFICER'
  | 'SALES_MANAGER'
  | 'SENIOR_MANAGER'
  | 'SYSTEM_ADMIN';

export type UserRole = Role;

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING_APPROVAL';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  photo_url?: string;
  role: Role;
  status: UserStatus;
  password?: string; // Admin-configured login password
  pin?: string; // 4-6 digit quick security PIN
  phone?: string;
  job_title?: string;
  department?: string;
  requires_password_change?: boolean;
  password_updated_at?: string;
  last_login_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Organization {
  id: string;
  name: string;
  type_of_business?: string;
  business_type?: string;
  sector?: string;
  domain?: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
  city?: string;
  district?: string;
  latitude?: number;
  longitude?: number;
  relationship_status?: string;
  lead_source?: string;
  priority?: string;
  assigned_to?: string;
  created_by: string;
  created_at?: string;
  updated_at?: string;
}

export interface Contact {
  id: string;
  organization_id: string;
  name: string;
  position?: string;
  department?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  is_decision_maker?: boolean;
  relationship_strength?: string;
  notes?: string;
  created_by: string;
  created_at?: string;
  updated_at?: string;
}

export type AssignmentType = 'SELF_PLANNED' | 'MANAGER_ASSIGNED' | 'SYSTEM_RECOMMENDED';
export type VisitStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULE_REQUESTED';
export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';
export type RelationshipStatus = 'Lead' | 'Customer' | 'Partner' | 'Inactive';

export interface PlannedVisit {
  id: string;
  daily_plan_id?: string;
  employee_id: string;
  organization_id: string;
  planned_date: string; // YYYY-MM-DD
  planned_start_time: string; // HH:MM or HH:MM AM/PM
  estimated_duration: number; // duration in minutes
  sequence?: number;
  purpose: string;
  priority: Priority;
  assignment_type: AssignmentType;
  assigned_by?: string;
  status: VisitStatus;
  notes?: string;
  reschedule_reason?: string;
  created_at?: string;
  updated_at?: string;

  // Populated relationships
  organization?: Organization;
  employee?: AppUser;
  assigner?: AppUser;
}

export interface FollowUp {
  id: string;
  organization_id: string;
  contact_id?: string;
  assigned_to: string;
  title: string;
  description?: string;
  due_date: string;
  priority: Priority;
  status: 'PENDING' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  created_by: string;
  created_at?: string;

  // Populated
  organization?: Organization;
  employee?: AppUser;
}

export type FieldSessionStatus = 'ACTIVE' | 'PAUSED' | 'ENDED';

export interface FieldSession {
  id: string;
  employee_id: string;
  session_date: string;
  start_time: string;
  end_time?: string;
  start_latitude?: number;
  start_longitude?: number;
  end_latitude?: number;
  end_longitude?: number;
  current_latitude?: number;
  current_longitude?: number;
  last_location_time?: string;
  status: FieldSessionStatus;
  total_visits_planned: number;
  total_visits_completed: number;
  total_opportunities_created: number;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export type VisitOutcome = 
  | 'INTERESTED'
  | 'QUOTATION_REQUESTED'
  | 'FOLLOW_UP_REQUIRED'
  | 'CLOSED_WON'
  | 'RESCHEDULED'
  | 'NOT_INTERESTED';

export interface VisitLog {
  id: string;
  planned_visit_id?: string;
  session_id?: string;
  organization_id: string;
  employee_id: string;
  check_in_time: string;
  check_out_time?: string;
  check_in_lat?: number;
  check_in_lng?: number;
  check_out_lat?: number;
  check_out_lng?: number;
  contact_person?: string;
  contact_phone?: string;
  meeting_summary: string;
  client_feedback?: string;
  outcome: VisitOutcome;
  opportunity_created?: boolean;
  opportunity_id?: string;
  follow_up_id?: string;
  duration_minutes?: number;
  created_at?: string;

  // Populated
  organization?: Organization;
}

export type OpportunityStage = 
  | 'IDENTIFIED' 
  | 'QUALIFIED' 
  | 'PROPOSAL_SENT' 
  | 'NEGOTIATION' 
  | 'WON' 
  | 'LOST';

export interface Opportunity {
  id: string;
  organization_id: string;
  contact_id?: string;
  created_by: string;
  title: string;
  product_or_service: string;
  estimated_value: number;
  currency: 'RWF' | 'USD';
  stage: OpportunityStage;
  expected_close_date: string;
  confidence_percentage?: number;
  notes?: string;
  created_at?: string;
  updated_at?: string;

  // Populated
  organization?: Organization;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  related_entity_type?: string;
  related_entity_id?: string;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  details?: string;
  target_id?: string;
  metadata?: any;
  timestamp: string;
}

export type MessageUrgency = 'LOW' | 'NORMAL' | 'URGENT' | 'CRITICAL';
export type MessageSituation = 
  | 'PRICING_APPROVAL'
  | 'TENDER_ALERT'
  | 'SAMPLE_REQUEST'
  | 'CLIENT_OBJECTION'
  | 'ROUTE_DELAY'
  | 'FIELD_EMERGENCY'
  | 'DEAL_WON'
  | 'GENERAL';

export interface InternalMessage {
  id: string;
  sender_id: string;
  sender_name?: string;
  sender_role?: Role | string;
  recipient_id?: string | null; // specific user ID or null for role broadcast
  recipient_role?: Role | 'ALL'; // role broadcast or 'ALL'
  recipient_name?: string;
  situation: MessageSituation;
  urgency: MessageUrgency;
  title: string;
  body: string;
  organization_id?: string;
  organization_name?: string;
  planned_visit_id?: string;
  latitude?: number;
  longitude?: number;
  read: boolean;
  status: 'SENT' | 'DELIVERED' | 'QUEUED_OFFLINE';
  created_at: string;
}

export type OfflineActionType = 
  | 'START_SESSION'
  | 'END_SESSION'
  | 'LOG_VISIT'
  | 'CREATE_ORGANIZATION'
  | 'CREATE_OPPORTUNITY'
  | 'CREATE_FOLLOW_UP'
  | 'SEND_MESSAGE';

export interface OfflineAction {
  id: string;
  type: OfflineActionType;
  payload: any;
  timestamp: string;
  status: 'PENDING' | 'SYNCING' | 'SYNCED' | 'FAILED';
  retryCount: number;
  lastError?: string;
  summaryText: string;
}

// ==========================================
// TENDER MANAGEMENT TYPES
// ==========================================

export type TenderBidStatus = 
  | 'Draft'
  | 'Preparing'
  | 'Submitted'
  | 'Under Evaluation'
  | 'Awarded'
  | 'Lost'
  | 'Cancelled'
  | 'Withdrawn'
  | 'Under Clarification';

export type TenderStage = 
  | 'Notice / EOI'
  | 'Document Review'
  | 'Technical Preparation'
  | 'Financial Preparation'
  | 'Bid Submission'
  | 'Proposal Opening'
  | 'Evaluation & Clarification'
  | 'Award & Negotiation'
  | 'Archived';

export type TenderSource = 
  | 'UMUCYO (E-Procurement)'
  | 'Newspaper / Print'
  | 'Direct Client Invitation'
  | 'DG Market'
  | 'Client Website / Portal'
  | 'Rwanda Revenue Authority'
  | 'Ministry / Public Agency'
  | 'Private RFP'
  | 'Referral / Partner'
  | 'Other';

export type TenderSubmissionMethod = 
  | 'UMUCYO (E-Procurement Online)'
  | 'Physical Hard Copy'
  | 'Email Submission'
  | 'Online Client Portal'
  | 'Courier / Hand Delivery'
  | 'Other';

export type TenderResult = 
  | 'Pending'
  | 'Won / Awarded'
  | 'Lost / Not Awarded'
  | 'Disqualified / Ineligible'
  | 'Cancelled'
  | 'Withdrawn';

export type TenderDocType = 
  | 'TECHNICAL_PROPOSAL'
  | 'FINANCIAL_BOQ'
  | 'COMPLIANCE_CERTIFICATE'
  | 'BID_SECURITY_BOND'
  | 'POWER_OF_ATTORNEY'
  | 'MANUFACTURER_AUTHORIZATION'
  | 'FULL_DOSSIER'
  | 'OTHER';

export type TenderReviewStatus = 
  | 'DRAFT'
  | 'SUBMITTED_FOR_REVIEW'
  | 'REVISION_REQUESTED'
  | 'VERIFIED_AND_STAMPED'
  | 'REJECTED';

export interface TenderRequiredDocument {
  id: string;
  name: string; // e.g. "RRA Tax Clearance Certificate", "Valid Bid Security Bond", "Manufacturer Authorization Form"
  category: 'ADMINISTRATIVE' | 'TECHNICAL' | 'FINANCIAL' | 'LEGAL' | 'OTHER';
  is_mandatory: boolean;
  notes?: string;
  is_verified?: boolean;
  matched_drive_doc_id?: string;
  matched_drive_doc_name?: string;
}

export interface TenderSpecificationItem {
  id: string;
  title: string; // e.g. "Core i7 / 32GB RAM / 1TB SSD Workstations", "Delivery within 30 days from PO"
  category: 'HARDWARE' | 'SOFTWARE' | 'SERVICE' | 'TIMELINE' | 'WARRANTY' | 'EXPERIENCE' | 'GENERAL';
  requirement_detail: string;
  is_compliant?: boolean;
  compliance_notes?: string;
}

export interface TenderGoogleDriveDoc {
  id: string; // unique ID
  file_id: string; // Google Drive File ID
  file_name: string;
  mime_type: string;
  size_bytes?: number;
  web_view_link: string; // Google Drive viewing link
  web_content_link?: string; // Direct download link
  thumbnail_link?: string;
  doc_type: TenderDocType;
  uploaded_by_id: string;
  uploaded_by_name: string;
  uploaded_at: string;
  notes?: string;
  version?: number;
}

export interface TenderExecutiveStamp {
  stamped_by_id: string;
  stamped_by_name: string;
  stamped_by_role: Role | string;
  stamped_at: string;
  stamp_code: string; // Verification reference e.g. HIFI-STAMP-2025-08-9842
  stamp_type: 'CEO_FINAL_APPROVAL' | 'ADMIN_VERIFICATION' | 'LEGAL_COMPLIANCE';
  verification_notes?: string;
  official_seal_url?: string;
}

export interface TenderReviewSubmission {
  id: string;
  tender_id: string;
  submitted_by_id: string;
  submitted_by_name: string;
  submitted_at: string;
  status: TenderReviewStatus;
  documents: TenderGoogleDriveDoc[];
  submission_notes?: string;
  target_submission_deadline?: string;
  
  // Executive Review & Verification details
  reviewed_by_id?: string;
  reviewed_by_name?: string;
  reviewed_by_role?: Role | string;
  reviewed_at?: string;
  review_verdict?: 'APPROVED' | 'REVISION_NEEDED' | 'REJECTED';
  review_feedback?: string;
  checklist?: {
    technical_compliance: boolean;
    financial_boq_verified: boolean;
    bid_bond_attached: boolean;
    tax_clearance_valid: boolean;
    executive_authorization_granted: boolean;
  };
  
  // Official Digital Verification Stamp
  stamp?: TenderExecutiveStamp;
}

export interface Tender {
  id: string; // Internal unique ID or Tender ID
  tender_id: string; // e.g. TND-2025-001
  tender_reference_no: string; // Tender Reference No.
  tender_name: string; // Tender Name
  tender_link?: string; // Tender Link (URL)
  source: TenderSource | string; // Source (UMUCYO, Newspaper, Direct Invitation, etc.)
  client_organization: string; // Client/Organization
  organization_id?: string; // Optional linked Organization ID
  contact_person?: string; // Contact Person
  address?: string; // Address / Physical submission location
  email?: string; // Email
  phone_number?: string; // Phone Number
  closing_date: string; // Closing Date (YYYY-MM-DD)
  submission_time?: string; // Submission Time (e.g. 10:00 AM / 14:30)
  tender_fee?: string; // Tender Fee (e.g. 5,000 RWF / Free / Non-refundable)
  bid_status: TenderBidStatus; // Bid Status
  stage: TenderStage; // Stage
  submission_method: TenderSubmissionMethod | string; // Submission Method
  proposal_opening?: string; // Proposal Opening (Date, Time, Venue or Notes)
  result: TenderResult; // Result
  remarks?: string; // Remarks / Notes / Bid bond / Specifications

  // Additional tracking helpers
  estimated_value?: number; // Estimated Contract / Bid Value in currency
  currency?: 'RWF' | 'USD'; // Currency
  bid_bond_amount?: string; // Bid Security / Guarantee
  
  // Assignment & Task Delegation (Confidential / Role-Based Access)
  assigned_to?: string; // Tender Officer ID (Confidential to non-assignees)
  assigned_user_name?: string; // Assigned officer full name
  assigned_by?: string; // Name or ID of Admin / Manager who assigned
  assigned_at?: string; // ISO Timestamp of assignment
  assignment_deliverable?: string; // e.g. "Full Dossier Assembly & UMUCYO Submission"
  assignment_notes?: string; // Admin directives & instructions
  assignment_priority?: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
  assignment_due_date?: string; // Target internal submission deadline
  acknowledged_at?: string; // Timestamp when officer acknowledged task
  officer_progress_note?: string; // Latest progress update from assigned officer

  // Official Tender Announcement Documents & Technical Specifications
  announcement_text?: string;
  required_documents?: TenderRequiredDocument[];
  specifications?: TenderSpecificationItem[];
  announcement_fetched_at?: string;
  announcement_source_url?: string;
  announcement_source_domain?: string;
  announcement_raw_scope?: string;
  downloadable_files?: Array<{ name: string; url: string; file_type?: string }>;

  // Google Drive & CEO/Admin Review & Stamping Integration
  review_status?: TenderReviewStatus;
  drive_documents?: TenderGoogleDriveDoc[];
  executive_stamp?: TenderExecutiveStamp;
  review_submission?: TenderReviewSubmission;

  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface TenderTask {
  id: string;
  tender_id: string;
  title: string;
  deliverable_type: 'TECHNICAL_BID' | 'FINANCIAL_BOQ' | 'DOCUMENT_COMPLIANCE' | 'PORTAL_SUBMISSION' | 'CLARIFICATION' | 'BID_SECURITY' | 'FULL_DOSSIER';
  assigned_to_id: string;
  assigned_to_name: string;
  assigned_by_id: string;
  assigned_by_name: string;
  priority: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'PENDING' | 'IN_PROGRESS' | 'SUBMITTED_FOR_REVIEW' | 'COMPLETED' | 'CANCELLED';
  due_date: string;
  instructions?: string;
  officer_notes?: string;
  created_at: string;
  updated_at?: string;
  acknowledged_at?: string;
}

export interface TenderSubscriptionRule {
  id: string;
  name: string;
  keywords: string[]; // e.g. ['electronics', 'installations', 'power', 'cables']
  match_fields: ('tender_name' | 'remarks' | 'client_organization')[];
  is_active: boolean;
  notify_push: boolean;
  notify_email: boolean;
  admin_email: string;
  created_at: string;
  last_triggered_at?: string;
  match_count: number;
}

export interface TenderAlertNotification {
  id: string;
  subscription_rule_id: string;
  subscription_rule_name: string;
  tender_id: string;
  tender_reference_no: string;
  tender_name: string;
  tender_link?: string;
  client_organization: string;
  closing_date: string;
  matched_keywords: string[];
  channel: 'PUSH' | 'EMAIL' | 'BOTH';
  recipient_email?: string;
  read: boolean;
  created_at: string;
}

export interface EmailAlertDispatchLog {
  id: string;
  recipient: string;
  subject: string;
  subscription_name: string;
  tender_reference: string;
  tender_title: string;
  client_name: string;
  matched_keywords: string[];
  sent_at: string;
  status: 'DELIVERED' | 'SENT' | 'QUEUED';
  html_preview: string;
}

