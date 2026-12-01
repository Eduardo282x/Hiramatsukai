import { IDojo } from "../dojos/dojo.interface";

export interface IActivity {
  id: number;
  name: string;
  date: Date;
  place: string;
  price: number;
  latitude: number;
  longitude: number;
  dojoIds: number[];
  createdDate: Date;
  type: string;
  description: string;
  postulated: number;
  ActivityDojos: IDojo[] | IDojoEdit[]; 
}

export interface IDojoEdit {
  dojo: Dojo;
}

export interface Dojo {
  id:      number;
  dojo:    string;
  address: string;
}

export type AppliedStudentStatus = "PENDING" | "APPROVED" | "DECLINED";

export interface IAppliedStudentUser {
  id: number;
  name: string;
  lastName: string;
  identification?: string;
  username?: string;
  profileImg?: string;
}

export interface IAppliedStudent {
  id: number;
  userId: number;
  martialArtId: number;
  activityId: number;
  authorizedStatus: AppliedStudentStatus;
  rejectionReason?: string | null;
  rejectedAt?: Date | string | null;
  userApplied?: number;
  userAuthorized?: number | null;
  createdAt?: Date | string;
  user: IAppliedStudentUser;
  appliedBy?: IAppliedStudentUser | null;
  authorizedBy?: IAppliedStudentUser | null;
  ranks: {
    id: number;
    belt: string;
    code: string;
    rank_name: string;
    martialArt: {
      id: number;
      martialArt: string;
    };
    martialArtId?: number;
  };
  currentRank: {
    id: number;
    belt: string;
    code: string;
    rank_name: string;
  } | null;
  activity: {
    id: number;
    name: string;
    date: Date;
    description?: string;
  };
}

export type AuditActionType =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "AUTHORIZE"
  | "REJECT";

export interface IAuditLog {
  id: number;
  entity: string;
  entityId: number;
  action: AuditActionType;
  userId: number | null;
  description: string;
  before: unknown;
  after: unknown;
  metadata: {
    activityId?: number;
    from?: AppliedStudentStatus | null;
    to?: AppliedStudentStatus | null;
    reason?: string;
    changedBy?: number;
    rejectedBy?: number;
    [key: string]: unknown;
  } | null;
  createdAt: string;
  user: {
    id: number;
    name: string;
    lastName: string;
    username: string;
  } | null;
}

export interface IActivityCreate { 
  name: string;
  date: Date;
  place: string;
  price: number;
  latitude: number;
  longitude: number;
  dojoIds: number[];
  type: string;
  description: string;  
}

export interface IExam {
  id: number;
  status: "Aprobado" | "Reprobado" | "Pendiente";
  activity: {
    id: number;
    name: string;
    description: string;
    date: Date;
  };
  user: {
    id: number;
    name: string;
    lastName: string;
  };
  evaluatedBy?: {
    id: number;
    name: string;
    lastName: string;
  } | null;
  appliedBy?: {
    id: number;
    name: string;
    lastName: string;
  } | null;
  authorizedBy?: {
    id: number;
    name: string;
    lastName: string;
  } | null;
  ranks: {
    id: number;
    belt: string;
    code: string;
    rank_name: string;
    martialArt: {
      id: number;
      martialArt: string;
    };
  };
  previousRank: {
    id: number;
    belt: string;
    code: string;
    rank_name: string;
    martialArt: {
      id: number;
      martialArt: string;
    };
  };
  createdAt: Date;
}









