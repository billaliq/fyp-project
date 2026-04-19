export interface ProposalSubmission {
    id: number;
    studentName: string;
    proposalTitle: string;
    notes?: string;
    coordinatorName: string;
    fileName: string;
    originalFileName: string;
    submittedAt: string;
    status: 'pending' | 'approved' | 'rejected';
    coordinatorComment?: string | null;
    reviewedAt?: string | null;
    supervisorMarks?: number | null;
    supervisorNotes?: string | null;
    supervisorName?: string | null;
}


