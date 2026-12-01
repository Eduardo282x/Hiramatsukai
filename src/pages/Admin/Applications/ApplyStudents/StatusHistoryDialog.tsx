import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader } from "@/components/spinner/Loader";
import { useAppliedStudentHistory } from "@/hooks/useActivities";
import { dateFormatterIntoLong, timeFormatter } from "@/helpers/formatter";
import type {
  AppliedStudentStatus,
  IAppliedStudent,
  IAuditLog,
} from "@/services/activities/activity.interface";
import {
  CheckCircle,
  Clock3,
  History,
  PlusCircle,
  RefreshCw,
  Trash2,
  UserRound,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import {
  APPLICATION_STATUS_CONFIG,
  getApplicationStatus,
} from "../applicationStatus";

interface StatusHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: IAppliedStudent | null;
}

interface ActionConfig {
  label: string;
  icon: LucideIcon;
  iconClass: string;
  bubbleClass: string;
}

const ACTION_CONFIG: Record<string, ActionConfig> = {
  CREATE: {
    label: "Postulación creada",
    icon: PlusCircle,
    iconClass: "text-brand-blue",
    bubbleClass: "bg-brand-blue/10 border-brand-blue/20",
  },
  AUTHORIZE: {
    label: "Postulación aprobada",
    icon: CheckCircle,
    iconClass: "text-green-600",
    bubbleClass: "bg-green-50 border-green-200",
  },
  REJECT: {
    label: "Postulación rechazada",
    icon: XCircle,
    iconClass: "text-red-600",
    bubbleClass: "bg-red-50 border-red-200",
  },
  DELETE: {
    label: "Postulación eliminada",
    icon: Trash2,
    iconClass: "text-muted-foreground",
    bubbleClass: "bg-muted border-border",
  },
  UPDATE: {
    label: "Postulación actualizada",
    icon: RefreshCw,
    iconClass: "text-brand-indigo",
    bubbleClass: "bg-brand-indigo/10 border-brand-indigo/20",
  },
};

const getStatusLabel = (status?: AppliedStudentStatus | null) => {
  if (!status) return null;
  return APPLICATION_STATUS_CONFIG[getApplicationStatus(status)].label;
};

function HistoryItem({ log }: { log: IAuditLog }) {
  const config = ACTION_CONFIG[log.action] ?? ACTION_CONFIG.UPDATE;
  const Icon = config.icon;
  const from = getStatusLabel(log.metadata?.from ?? null);
  const to = getStatusLabel(log.metadata?.to ?? null);
  const reason =
    log.metadata?.reason ||
    (typeof log.after === "object" && log.after !== null
      ? String(
          (log.after as { rejectionReason?: string | null })
            .rejectionReason ?? "",
        )
      : "");
  const userName = log.user
    ? `${log.user.name} ${log.user.lastName}`.trim()
    : "Usuario no disponible";

  return (
    <li className="relative pl-11 sm:pl-12">
      <span
        className={`absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full border sm:h-9 sm:w-9 ${config.bubbleClass}`}
        aria-hidden="true"
      >
        <Icon className={`h-4 w-4 ${config.iconClass}`} />
      </span>

      <div className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
              {config.label}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <UserRound className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{userName}</span>
            </p>
          </div>
          <p className="flex items-center gap-1 text-[11px] text-muted-foreground sm:shrink-0 sm:text-xs">
            <Clock3 className="h-3 w-3" />
            {dateFormatterIntoLong(log.createdAt)} ·{" "}
            {timeFormatter(log.createdAt)}
          </p>
        </div>

        {from && to && from !== to && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="rounded-md bg-muted px-2 py-0.5 font-medium text-muted-foreground">
              {from}
            </span>
            <span className="text-muted-foreground">→</span>
            <span className="rounded-md bg-brand-gold/15 px-2 py-0.5 font-semibold text-brand-gold-deep">
              {to}
            </span>
          </div>
        )}

        {log.description && (
          <p className="mt-2 break-words text-xs text-muted-foreground">
            {log.description}
          </p>
        )}

        {reason && log.action === "REJECT" && (
          <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
            <span className="font-semibold">Motivo: </span>
            {reason}
          </p>
        )}
      </div>
    </li>
  );
}

export default function StatusHistoryDialog({
  open,
  onOpenChange,
  student,
}: StatusHistoryDialogProps) {
  const { history, isLoading } = useAppliedStudentHistory(
    open ? (student?.id ?? null) : null,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] max-w-lg flex-col border-0 bg-card shadow-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-foreground sm:text-xl">
            <History className="h-5 w-5 text-brand-gold-deep" />
            Historial de postulación
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {student
              ? `${student.user?.name ?? ""} ${student.user?.lastName ?? ""}`.trim()
              : "Postulación"}
            {student?.ranks?.martialArt?.martialArt
              ? ` · ${student.ranks.martialArt.martialArt}`
              : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="-mx-4 flex-1 overflow-y-auto px-4 sm:-mx-6 sm:px-6">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader message="Cargando historial..." />
            </div>
          )}

          {!isLoading && !history.length && (
            <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
              <History className="mb-3 h-10 w-10 text-border" />
              <p className="text-sm font-medium">
                No hay cambios registrados todavía
              </p>
              <p className="mt-1 text-xs">
                Los cambios de estado aparecerán aquí.
              </p>
            </div>
          )}

          {!isLoading && history.length > 0 && (
            <ol className="relative space-y-3 py-2 before:absolute before:bottom-2 before:left-4 before:top-2 before:w-px before:bg-border sm:before:left-[18px]">
              {history.map((log) => (
                <HistoryItem key={log.id} log={log} />
              ))}
            </ol>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
