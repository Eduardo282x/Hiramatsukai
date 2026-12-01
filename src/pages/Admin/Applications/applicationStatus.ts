import { CheckCircle, Clock, XCircle, type LucideIcon } from "lucide-react";
import type { AppliedStudentStatus } from "@/services/activities/activity.interface";

export interface ApplicationStatusConfig {
  label: string;
  icon: LucideIcon;
  badgeClass: string;
  dotClass: string;
  hoverClass: string;
}

export const APPLICATION_STATUS_CONFIG: Record<
  AppliedStudentStatus,
  ApplicationStatusConfig
> = {
  PENDING: {
    label: "Pendiente",
    icon: Clock,
    badgeClass: "border-amber-300 bg-amber-50 text-amber-700",
    dotClass: "bg-amber-500",
    hoverClass: "hover:bg-amber-50",
  },
  APPROVED: {
    label: "Aprobada",
    icon: CheckCircle,
    badgeClass: "border-green-300 bg-green-50 text-green-700",
    dotClass: "bg-green-500",
    hoverClass: "hover:bg-green-50",
  },
  DECLINED: {
    label: "Rechazada",
    icon: XCircle,
    badgeClass: "border-red-300 bg-red-50 text-red-700",
    dotClass: "bg-red-500",
    hoverClass: "hover:bg-red-50",
  },
};

export const getApplicationStatus = (
  status?: AppliedStudentStatus,
): AppliedStudentStatus =>
  status === "APPROVED" || status === "DECLINED" || status === "PENDING"
    ? status
    : "PENDING";
