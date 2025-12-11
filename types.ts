export enum AgentType {
  COORDINATOR = 'Sistem Rumah Sakit (Koordinator)',
  PATIENT_MANAGER = 'Manajer Informasi Pasien',
  MEDICAL_ASSISTANT = 'Asisten Informasi Medis',
  DOCUMENT_CREATOR = 'Pembuat Dokumen',
  ADMIN_HANDLER = 'Penangan Tugas Administratif',
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  agent?: AgentType; // The agent who responded
  timestamp: Date;
  isRouting?: boolean; // If true, this is a system message about routing
}

export interface RoutingResult {
  targetAgent: AgentType;
  reason: string;
}

export interface AgentStatus {
  type: AgentType;
  isActive: boolean;
  description: string;
  icon: string;
}