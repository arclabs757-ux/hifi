import { AppUser, Role, Tender } from '../types';
import { supabase } from './supabase';
import { TenderService } from './tendersData';

export interface TenderOfficerProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: string;
  avatar_url?: string;
  specialization?: string;
  department?: string;
  phone?: string;
  activeBidsCount?: number;
  completedBidsCount?: number;
}

// Certified Fallback Tender Officers for offline/initial state
export const DEFAULT_TENDER_OFFICERS: TenderOfficerProfile[] = [
  {
    id: 'usr-to-001',
    name: 'Aimable Nshimiyimana',
    email: 'aimable.n@hifi.rw',
    role: 'TENDER_OFFICER',
    status: 'ACTIVE',
    specialization: 'Senior UMUCYO E-Procurement Specialist (IT & Telecom)',
    department: 'Procurement & Bid Operations',
    phone: '+250 788 123 456',
    activeBidsCount: 3,
    completedBidsCount: 28
  },
  {
    id: 'usr-to-002',
    name: 'Divine Mukamana',
    email: 'divine.m@hifi.rw',
    role: 'TENDER_OFFICER',
    status: 'ACTIVE',
    specialization: 'Technical Compliance & Hardware BoQ Lead',
    department: 'Procurement & Bid Operations',
    phone: '+250 788 234 567',
    activeBidsCount: 2,
    completedBidsCount: 19
  },
  {
    id: 'usr-to-003',
    name: 'Jean-Claude Habimana',
    email: 'jeanclaude.h@hifi.rw',
    role: 'TENDER_OFFICER',
    status: 'ACTIVE',
    specialization: 'Government & NGO Tender Dossier Analyst',
    department: 'Procurement & Bid Operations',
    phone: '+250 788 345 678',
    activeBidsCount: 1,
    completedBidsCount: 34
  },
  {
    id: 'usr-to-004',
    name: 'Clarisse Uwase',
    email: 'clarisse.u@hifi.rw',
    role: 'TENDER_OFFICER',
    status: 'ACTIVE',
    specialization: 'Commercial Bids & Financial Envelope Modeler',
    department: 'Procurement & Bid Operations',
    phone: '+250 788 456 789',
    activeBidsCount: 2,
    completedBidsCount: 15
  }
];

export class TenderOfficersService {
  /**
   * Fetch ONLY users with role === 'TENDER_OFFICER'
   * Guaranteed to exclude all other roles (Admins, Marketing, Sales, CEOs).
   */
  static async getTenderOfficers(): Promise<TenderOfficerProfile[]> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'TENDER_OFFICER')
        .order('name');

      if (!error && data) {
        // Compute active counts if available
        const currentTenders = await TenderService.getTenders();
        return data.map((user: any) => {
          const activeCount = currentTenders.filter(
            t => t.assigned_to === user.id && t.bid_status !== 'Awarded' && t.bid_status !== 'Lost' && t.bid_status !== 'Cancelled'
          ).length;
          
          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role as Role,
            status: user.status || 'ACTIVE',
            specialization: user.position || user.department || 'Procurement & Bid Officer',
            department: user.department || 'Procurement & Bid Operations',
            phone: user.phone || '',
            activeBidsCount: activeCount,
            completedBidsCount: 0
          };
        });
      }
    } catch (err) {
      console.warn('Error querying Supabase profiles for tender officers:', err);
    }

    return [];
  }

  /**
   * Assign tender to a designated Tender Officer
   */
  static async assignTender(
    tenderId: string,
    officer: TenderOfficerProfile,
    assignerUser: AppUser,
    options: {
      deliverable?: string;
      notes?: string;
      priority?: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
      dueDate?: string;
      autoAdvanceStage?: boolean;
    }
  ): Promise<Tender | null> {
    const now = new Date().toISOString();

    const updates: Partial<Tender> = {
      assigned_to: officer.id,
      assigned_user_name: officer.name,
      assigned_by: assignerUser.name || 'System Admin',
      assigned_at: now,
      assignment_deliverable: options.deliverable || 'Full Dossier Assembly & Bid Submission Lead',
      assignment_notes: options.notes || '',
      assignment_priority: options.priority || 'HIGH',
      assignment_due_date: options.dueDate || '',
      acknowledged_at: undefined // reset acknowledgement for new assignment
    };

    if (options.autoAdvanceStage) {
      updates.bid_status = 'Preparing';
      updates.stage = 'Document Review';
    }

    return await TenderService.updateTender(tenderId, updates);
  }

  /**
   * Revoke / unassign tender
   */
  static async unassignTender(tenderId: string, adminUser: AppUser): Promise<Tender | null> {
    const updates: Partial<Tender> = {
      assigned_to: undefined,
      assigned_user_name: undefined,
      assigned_by: undefined,
      assigned_at: undefined,
      assignment_deliverable: undefined,
      assignment_notes: undefined,
      assignment_priority: undefined,
      assignment_due_date: undefined,
      acknowledged_at: undefined,
      officer_progress_note: undefined
    };

    return await TenderService.updateTender(tenderId, updates);
  }

  /**
   * Officer acknowledges assignment receipt
   */
  static async acknowledgeAssignment(tenderId: string, officer: AppUser): Promise<Tender | null> {
    const now = new Date().toISOString();
    return await TenderService.updateTender(tenderId, {
      acknowledged_at: now,
      bid_status: 'Preparing',
      stage: 'Technical Preparation'
    });
  }

  /**
   * Officer posts progress update note
   */
  static async updateOfficerProgress(
    tenderId: string, 
    progressNote: string,
    newStage?: any
  ): Promise<Tender | null> {
    const updates: Partial<Tender> = {
      officer_progress_note: progressNote
    };
    if (newStage) {
      updates.stage = newStage;
    }
    return await TenderService.updateTender(tenderId, updates);
  }

  /**
   * Helper: evaluates assignment privacy and access permissions
   */
  static getAssignmentPrivacyState(tender: Tender, currentUser: AppUser | null): {
    state: 'UNASSIGNED' | 'ASSIGNED_TO_CURRENT_USER' | 'ASSIGNED_TO_OTHER_OFFICER' | 'ADMIN_OVERSIGHT';
    displayLabel: string;
    officerName: string | null;
    isCurrentAssignee: boolean;
    canAssignOrModify: boolean;
    isAdmin: boolean;
  } {
    const isAdmin = currentUser?.role === 'SYSTEM_ADMIN' || currentUser?.role === 'CEO' || currentUser?.role === 'MARKETING_MANAGER';
    
    // Check if tender is assigned
    const hasAssignee = Boolean(tender.assigned_to || tender.assigned_user_name);

    if (!hasAssignee) {
      return {
        state: 'UNASSIGNED',
        displayLabel: 'Unassigned',
        officerName: null,
        isCurrentAssignee: false,
        canAssignOrModify: isAdmin,
        isAdmin
      };
    }

    // Check if current user is the assigned officer
    const isCurrentAssignee = Boolean(
      currentUser && (
        currentUser.id === tender.assigned_to || 
        (tender.assigned_user_name && currentUser.name && 
          tender.assigned_user_name.toLowerCase().trim() === currentUser.name.toLowerCase().trim()) ||
        (tender.assigned_to && currentUser.email && tender.assigned_to.includes(currentUser.email))
      )
    );

    if (isAdmin) {
      return {
        state: 'ADMIN_OVERSIGHT',
        displayLabel: tender.assigned_user_name || 'Assigned Officer',
        officerName: tender.assigned_user_name || 'Assigned Officer',
        isCurrentAssignee,
        canAssignOrModify: true,
        isAdmin: true
      };
    }

    if (isCurrentAssignee) {
      return {
        state: 'ASSIGNED_TO_CURRENT_USER',
        displayLabel: 'Assigned to You',
        officerName: tender.assigned_user_name || currentUser?.name || 'You',
        isCurrentAssignee: true,
        canAssignOrModify: false,
        isAdmin: false
      };
    }

    // Confidential to all other users and other officers
    return {
      state: 'ASSIGNED_TO_OTHER_OFFICER',
      displayLabel: 'Assigned to Another Officer',
      officerName: null, // Identity strictly masked
      isCurrentAssignee: false,
      canAssignOrModify: false,
      isAdmin: false
    };
  }
}
