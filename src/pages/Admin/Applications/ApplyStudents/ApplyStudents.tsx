import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Award,
  CalendarDays,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  History,
  MapPin,
  Search,
  UserCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { Loader } from "@/components/spinner/Loader";
import { TableComponent, Column } from "@/components/table/TableComponent";
import {
  useAuthorizeAppliedStudent,
  useExamsByActivity,
  useRejectAppliedStudent,
  useSaveExam,
} from "@/hooks/useActivities";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { dateFormatterIntoLong } from "@/helpers/formatter";
import type {
  AppliedStudentStatus,
  IActivity,
  IAppliedStudent,
  IAppliedStudentUser,
} from "@/services/activities/activity.interface";
import { useUserData } from "@/helpers/token";
import {
  APPLICATION_STATUS_CONFIG,
  getApplicationStatus,
} from "../applicationStatus";
import StatusHistoryDialog from "./StatusHistoryDialog";

interface ApplyStudentsProps {
  activeTab: string;
  appliedStudents: IAppliedStudent[];
  isLoading: boolean;
  getBeltColor: (grado: string) => string;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  martialArtsMap: Record<number, string>;
  upcomingExams: IActivity[];
}

type StatusFilter = "ALL" | AppliedStudentStatus;

const STATUS_FILTERS: StatusFilter[] = [
  "ALL",
  "PENDING",
  "APPROVED",
  "DECLINED",
];

export default function ApplyStudents({
  activeTab,
  appliedStudents,
  isLoading,
  getBeltColor,
  searchTerm,
  setSearchTerm,
  martialArtsMap,
  upcomingExams,
}: ApplyStudentsProps) {
  const { mutateAsync: saveExam, isPending: isSaving } = useSaveExam();
  const { mutate: authorize, isPending: isAuthorizing } =
    useAuthorizeAppliedStudent();
  const { mutate: reject, isPending: isRejecting } =
    useRejectAppliedStudent();

  const userData = useUserData();
  const canManage = !userData?.roles.some(({ rol }) => rol === "Estudiante");
  const canApprove =
    userData?.roles.some(
      ({ rol }) => rol === "Administrador" || rol === "Líder Maestro",
    ) ?? false;
  const isMobile = useMediaQuery("(max-width: 639px)");

  const [isManagingResults, setIsManagingResults] = useState(false);
  const [examStatuses, setExamStatuses] = useState<
    Record<string, "Aprobado" | "Reprobado">
  >({});
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState<IAppliedStudent | null>(
    null,
  );
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectDate, setRejectDate] = useState<Date | null>(null);
  const [reasonError, setReasonError] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyTarget, setHistoryTarget] = useState<IAppliedStudent | null>(
    null,
  );

  const activeExam = useMemo(() => {
    return [...upcomingExams].sort((a, b) => {
      const dateDiff = new Date(a.date).getTime() - new Date(b.date).getTime();
      return dateDiff !== 0 ? dateDiff : a.id - b.id;
    })[0];
  }, [upcomingExams]);

  const activeActivityId = activeExam?.id;

  const { exams: savedExams } = useExamsByActivity(activeActivityId ?? null);

  const activityApplications = useMemo(
    () =>
      appliedStudents.filter(
        (student) => student.activityId === activeActivityId,
      ),
    [appliedStudents, activeActivityId],
  );

  const statusCounts = useMemo(() => {
    const counts: Record<AppliedStudentStatus, number> = {
      PENDING: 0,
      APPROVED: 0,
      DECLINED: 0,
    };

    for (const student of activityApplications) {
      counts[getApplicationStatus(student.authorizedStatus)] += 1;
    }

    return counts;
  }, [activityApplications]);

  const approvedApplications = useMemo(
    () =>
      activityApplications.filter(
        (student) =>
          getApplicationStatus(student.authorizedStatus) === "APPROVED",
      ),
    [activityApplications],
  );

  const getFullName = (student: IAppliedStudent) =>
    `${student.user?.name ?? ""} ${student.user?.lastName ?? ""}`.trim() || "—";

  const getPersonName = (person?: IAppliedStudentUser | null) =>
    person
      ? `${person.name ?? ""} ${person.lastName ?? ""}`.trim() || "—"
      : "—";

  const getMartialArtName = (student: IAppliedStudent) =>
    martialArtsMap[student.ranks?.martialArtId ?? student.martialArtId] ||
    student.ranks?.martialArt?.martialArt ||
    "—";

  const getUserInfo = (student: IAppliedStudent) => {
    const user = student.user;
    return {
      identification: user?.identification || "—",
      username: user?.username || "—",
    };
  };

  const getInitials = (student: IAppliedStudent) =>
    `${student.user?.name?.[0] ?? ""}${student.user?.lastName?.[0] ?? ""}`
      .trim()
      .toUpperCase() || "?";

  const getUsernameLabel = (student: IAppliedStudent) => {
    const username = getUserInfo(student).username;
    return username === "—" ? "—" : `@${username}`;
  };

  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return activityApplications.filter((student) => {
      const status = getApplicationStatus(student.authorizedStatus);

      if (statusFilter !== "ALL" && status !== statusFilter) {
        return false;
      }

      if (!term) {
        return true;
      }

      const fullName =
        `${student.user?.name ?? ""} ${student.user?.lastName ?? ""}`.toLowerCase();
      const identification = (student.user?.identification ?? "").toLowerCase();
      const username = (student.user?.username ?? "").toLowerCase();
      const martialArt = (
        martialArtsMap[
          student.ranks?.martialArtId ?? student.martialArtId
        ] ??
        student.ranks?.martialArt?.martialArt ??
        ""
      ).toLowerCase();
      const belts =
        `${student.currentRank?.belt ?? ""} ${student.ranks?.belt ?? ""}`.toLowerCase();

      return [fullName, identification, username, martialArt, belts].some(
        (value) => value.includes(term),
      );
    });
  }, [
    activityApplications,
    martialArtsMap,
    searchTerm,
    statusFilter,
  ]);

  const handleToggleManage = () => {
    if (isManagingResults) {
      setIsManagingResults(false);
      return;
    }

    const savedStatuses = new Map<string, string>(
      savedExams.map(
        (exam) =>
          [
            `${exam.user.id}-${exam.ranks.martialArt.id}`,
            exam.status,
          ] as const,
      ),
    );

    const initialStatuses: Record<string, "Aprobado" | "Reprobado"> = {};
    for (const student of approvedApplications) {
      const key = `${student.userId}-${student.martialArtId}`;
      initialStatuses[key] =
        savedStatuses.get(key) === "Reprobado" ? "Reprobado" : "Aprobado";
    }
    setExamStatuses(initialStatuses);
    setIsManagingResults(true);
  };

  const toggleExamStatus = (key: string) => {
    setExamStatuses((prev) => ({
      ...prev,
      [key]: prev[key] === "Aprobado" ? "Reprobado" : "Aprobado",
    }));
  };

  const handleSaveResults = async () => {
    if (!activeActivityId || !approvedApplications.length) return;

    const exams = approvedApplications.map((student) => {
      const key = `${student.userId}-${student.martialArtId}`;
      return {
        userId: student.userId,
        martialArtId: student.martialArtId,
        status: examStatuses[key] ?? "Aprobado",
      };
    });

    try {
      await saveExam({ activityId: activeActivityId, exams });
      setIsManagingResults(false);
      setExamStatuses({});
    } catch {
      // El toast de error lo muestra el helper de la mutación.
    }
  };

  const canManageActiveExam = canManage && Boolean(activeExam);

  const openRejectDialog = (student: IAppliedStudent) => {
    if (!canApprove) return;
    setStatusTarget(student);
    setRejectionReason("");
    setReasonError("");
    setRejectDate(new Date());
    setStatusDialogOpen(true);
  };

  const closeStatusDialog = () => {
    setStatusDialogOpen(false);
    setStatusTarget(null);
    setRejectionReason("");
    setReasonError("");
    setRejectDate(null);
  };

  const handleRejectConfirm = () => {
    const reason = rejectionReason.trim();
    if (!reason) {
      setReasonError("La razón del rechazo es obligatoria.");
      return;
    }
    if (!statusTarget) return;

    reject(
      { id: statusTarget.id, reason },
      { onSuccess: closeStatusDialog },
    );
  };

  const openHistoryDialog = (student: IAppliedStudent) => {
    setHistoryTarget(student);
    setHistoryOpen(true);
  };

  const renderAction = (student: IAppliedStudent) => {
    const status = getApplicationStatus(student.authorizedStatus);
    const config = APPLICATION_STATUS_CONFIG[status];
    const StatusIcon = config.icon;

    const tooltipContent = (
      <div className="space-y-1">
        <p className="font-medium">{config.label}</p>
        <p>Postulado por: {getPersonName(student.appliedBy)}</p>
        {student.authorizedBy && (
          <p>Gestionado por: {getPersonName(student.authorizedBy)}</p>
        )}
        {student.rejectedAt && (
          <p>Rechazada el {dateFormatterIntoLong(student.rejectedAt)}</p>
        )}
        {student.rejectionReason && <p>{student.rejectionReason}</p>}
      </div>
    );

    const staticStatus = (
      <span
        className={`inline-flex h-11 w-full min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border bg-card px-2 text-xs font-medium sm:h-8 ${config.badgeClass}`}
      >
        <span
          className={`h-2 w-2 shrink-0 rounded-full ${config.dotClass}`}
          aria-hidden="true"
        />
        {config.label}
      </span>
    );

    if (!canApprove) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>{staticStatus}</TooltipTrigger>
          <TooltipContent
            side="top"
            className="max-w-64 whitespace-normal text-left"
          >
            {tooltipContent}
          </TooltipContent>
        </Tooltip>
      );
    }

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isAuthorizing || isRejecting}
            aria-label={`Acciones de la postulación de ${getFullName(student)} (${config.label})`}
            className={`h-11 w-full min-w-0 justify-center gap-1.5 whitespace-nowrap px-2 text-xs sm:h-8 ${config.badgeClass} ${config.hoverClass}`}
          >
            <StatusIcon className="h-3.5 w-3.5 shrink-0" />
            {config.label}
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          sideOffset={6}
          className="w-60 rounded-xl border-border bg-card p-1.5 shadow-xl"
        >
          <DropdownMenuLabel className="px-2 py-2">
            <p className="truncate font-medium text-foreground">
              {getFullName(student)}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Estado: {config.label}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Postulado por: {getPersonName(student.appliedBy)}
            </p>
            {student.authorizedBy && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                Gestionado por: {getPersonName(student.authorizedBy)}
              </p>
            )}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="min-h-11 text-green-700 focus:bg-green-50 focus:text-green-800 sm:min-h-0"
            disabled={
              status === "APPROVED" || isAuthorizing || isRejecting
            }
            onSelect={() => authorize(student.id)}
          >
            <CheckCircle className="h-4 w-4 text-green-600" />
            Aprobar postulación
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            className="min-h-11 sm:min-h-0"
            disabled={
              status === "DECLINED" || isAuthorizing || isRejecting
            }
            onSelect={() => openRejectDialog(student)}
          >
            <XCircle className="h-4 w-4" />
            Rechazar postulación
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="min-h-11 sm:min-h-0"
            onSelect={() => openHistoryDialog(student)}
          >
            <History className="h-4 w-4" />
            Ver historial
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const renderResultToggle = (student: IAppliedStudent) => {
    const key = `${student.userId}-${student.martialArtId}`;
    const isApproved = (examStatuses[key] ?? "Aprobado") === "Aprobado";

    return (
      <button
        type="button"
        role="checkbox"
        aria-checked={isApproved}
        aria-label={`Resultado de ${getFullName(student)}: ${isApproved ? "Aprobado" : "Reprobado"}`}
        onClick={() => toggleExamStatus(key)}
        className="group inline-flex min-h-11 items-center gap-2 rounded-lg px-1.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 sm:min-h-0"
      >
        <span
          aria-hidden="true"
          className={`flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition-all group-hover:scale-105 ${
            isApproved
              ? "border-green-500 bg-green-500 text-white shadow-sm shadow-green-500/30"
              : "border-red-500 bg-red-500 text-white shadow-sm shadow-red-500/30"
          }`}
        >
          {isApproved ? <Check className="size-4" /> : <X className="size-4" />}
        </span>
        <span
          className={`text-xs font-semibold ${
            isApproved ? "text-green-700" : "text-red-700"
          }`}
        >
          {isApproved ? "Aprobado" : "Reprobado"}
        </span>
      </button>
    );
  };

  const columnWidths = isManagingResults
    ? {
        applicant: "w-[18%]",
        identification: "w-[10%]",
        martialArt: "w-[12%]",
        belt: "w-[18%]",
        appliedBy: "w-[14%]",
        application: "w-[15%]",
        result: "w-[13%]",
      }
    : {
        applicant: "w-[22%]",
        identification: "w-[13%]",
        martialArt: "w-[15%]",
        belt: "w-[20%]",
        appliedBy: "w-[15%]",
        application: "w-[15%]",
      };

  const tableColumns: Column<IAppliedStudent>[] = [
    {
      header: "Postulante",
      headerClassName: `${columnWidths.applicant} min-w-0`,
      className: `${columnWidths.applicant} min-w-0`,
      render: (student) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-linear-to-br from-brand-gold to-brand-vermilion p-0.5">
            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-card text-xs font-bold text-brand-gold-deep">
              {student.user?.profileImg ? (
                <img
                  src={student.user.profileImg}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(student)
              )}
            </div>
          </div>
          <div className="min-w-0">
            <p
              className="truncate font-medium text-foreground"
              title={getFullName(student)}
            >
              {getFullName(student)}
            </p>
            <p
              className="truncate text-xs text-muted-foreground"
              title={getUsernameLabel(student)}
            >
              {getUsernameLabel(student)}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Cédula",
      headerClassName: `${columnWidths.identification} min-w-0`,
      className: `${columnWidths.identification} min-w-0`,
      render: (student) => (
        <span className="block max-w-full truncate text-sm text-muted-foreground">
          {getUserInfo(student).identification}
        </span>
      ),
    },
    {
      header: "Arte marcial",
      headerClassName: `${columnWidths.martialArt} min-w-0`,
      className: `${columnWidths.martialArt} min-w-0`,
      render: (student) => (
        <span className="block max-w-full truncate text-sm">
          {getMartialArtName(student)}
        </span>
      ),
    },
    {
      header: "Cinturón",
      headerClassName: `${columnWidths.belt} min-w-0 [white-space:normal]`,
      className: `${columnWidths.belt} min-w-0`,
      render: (student) => (
        <div className="flex min-w-0 items-center gap-1.5">
          <Badge
            variant="outline"
            className={`shrink-0 text-xs ${getBeltColor(student.currentRank?.belt || "")}`}
          >
            {student.currentRank?.belt || "Sin grado"}
          </Badge>
          <span
            className="shrink-0 text-muted-foreground"
            aria-label="a presentar"
          >
            →
          </span>
          <Badge
            variant="outline"
            className={`min-w-0 truncate text-xs font-bold ${getBeltColor(student.ranks?.belt || "")}`}
          >
            {student.ranks?.belt || "?"}
          </Badge>
        </div>
      ),
    },
    {
      header: "Postulado por",
      headerClassName: `${columnWidths.appliedBy} min-w-0`,
      className: `${columnWidths.appliedBy} min-w-0`,
      render: (student) => (
        <div className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
          <UserCheck className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate" title={getPersonName(student.appliedBy)}>
            {getPersonName(student.appliedBy)}
          </span>
        </div>
      ),
    },
    {
      header: "Estado postulación",
      headerClassName: `${columnWidths.application} min-w-0 text-center`,
      className: `${columnWidths.application} min-w-0 text-center`,
      render: (student) => (
        <div className="flex justify-center">{renderAction(student)}</div>
      ),
    },
    ...(isManagingResults
      ? [
          {
            header: "Resultado",
            headerClassName: `${columnWidths.result} min-w-0 text-center`,
            className: `${columnWidths.result} min-w-0 text-center`,
            render: (student: IAppliedStudent) => (
              <div className="flex justify-center">
                {getApplicationStatus(student.authorizedStatus) ===
                "APPROVED" ? (
                  renderResultToggle(student)
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Requiere aprobación
                  </span>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  const getFilterLabel = (filter: StatusFilter) =>
    filter === "ALL"
      ? "Todas"
      : APPLICATION_STATUS_CONFIG[filter].label;

  const getFilterCount = (filter: StatusFilter) =>
    filter === "ALL"
      ? activityApplications.length
      : statusCounts[filter];

  const renderEmptyState = () => {
    if (!activeExam) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Award className="mb-4 h-16 w-16 text-border" />
          <p className="text-lg font-medium">No hay exámenes próximos</p>
          <p className="mt-1 text-sm">
            Debe existir un examen programado para recibir postulaciones.
          </p>
        </div>
      );
    }

    if (!activityApplications.length) {
      return (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Users className="mb-4 h-16 w-16 text-border" />
          <p className="text-lg font-medium">
            No hay postulaciones para este examen
          </p>
          <p className="mt-1 text-sm">
            Las postulaciones de alumnos aparecerán aquí.
          </p>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <Search className="mb-4 h-12 w-12 text-border" />
        <p className="text-lg font-medium">
          No se encontraron postulaciones
        </p>
        <p className="mt-1 text-sm">
          Prueba con otro término de búsqueda o cambia el filtro.
        </p>
        <Button
          variant="outline"
          className="mt-4 h-11 border-border"
          onClick={() => {
            setSearchTerm("");
            setStatusFilter("ALL");
          }}
        >
          Limpiar filtros
        </Button>
      </div>
    );
  };

  return (
    <>
      {activeTab === "postulaciones" && (
        <div className="space-y-4 sm:space-y-6">
          {/* Examen activo */}
          <Card className="overflow-hidden border-border shadow-sm">
            <div className="bg-linear-to-r from-brand-gold/15 via-brand-gold/5 to-brand-vermilion/10 p-4 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-brand-gold to-brand-vermilion p-0.5 sm:h-14 sm:w-14">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-card">
                      <Award className="h-5 w-5 text-brand-gold-deep sm:h-7 sm:w-7" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Examen seleccionado
                    </p>
                    <h2 className="mt-0.5 break-words text-xl font-bold text-heading sm:text-2xl">
                      {activeExam?.name || "Sin examen próximo"}
                    </h2>
                    {activeExam && (
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-4 w-4 shrink-0" />
                          {dateFormatterIntoLong(activeExam.date)}
                        </span>
                        {activeExam.place && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 shrink-0" />
                            {activeExam.place}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid w-full grid-cols-3 gap-2 lg:w-auto lg:shrink-0">
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-2 py-2 text-center sm:px-4">
                    <p className="text-lg font-bold tabular-nums text-amber-700 sm:text-xl">
                      {statusCounts.PENDING}
                    </p>
                    <p className="text-[10px] font-medium text-amber-700 sm:text-xs">
                      Pendientes
                    </p>
                  </div>
                  <div className="rounded-xl border border-green-200 bg-green-50 px-2 py-2 text-center sm:px-4">
                    <p className="text-lg font-bold tabular-nums text-green-700 sm:text-xl">
                      {statusCounts.APPROVED}
                    </p>
                    <p className="text-[10px] font-medium text-green-700 sm:text-xs">
                      Aprobadas
                    </p>
                  </div>
                  <div className="rounded-xl border border-red-200 bg-red-50 px-2 py-2 text-center sm:px-4">
                    <p className="text-lg font-bold tabular-nums text-red-700 sm:text-xl">
                      {statusCounts.DECLINED}
                    </p>
                    <p className="text-[10px] font-medium text-red-700 sm:text-xs">
                      Rechazadas
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-xs text-muted-foreground">
                El instructor postula y un Líder Maestro o Administrador
                aprueba o rechaza la postulación.
              </p>
            </div>
          </Card>

          {/* Herramientas */}
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Buscar postulante"
                  placeholder="Buscar por nombre, cédula o usuario..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-11 border-border bg-card pl-10 text-base"
                />
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                {canManageActiveExam && (
                  <>
                    <Button
                      variant="outline"
                      aria-pressed={isManagingResults}
                      disabled={
                        !isManagingResults && !approvedApplications.length
                      }
                      title={
                        !approvedApplications.length
                          ? "Primero debe haber postulaciones aprobadas"
                          : undefined
                      }
                      className={`h-11 sm:h-10 ${
                        isManagingResults
                          ? "border-brand-gold bg-brand-gold/20 text-brand-gold-deep"
                          : "border-brand-gold/40 text-brand-gold-deep hover:bg-brand-gold/10"
                      }`}
                      onClick={handleToggleManage}
                    >
                      <ClipboardCheck data-icon="inline-start" />
                      Gestionar
                    </Button>
                    {isManagingResults && (
                      <Button
                        className="h-11 bg-brand-blue text-white hover:bg-brand-blue-dark sm:h-10"
                        disabled={isSaving}
                        onClick={handleSaveResults}
                      >
                        {isSaving
                          ? "Guardando..."
                          : "Guardar resultados"}
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {STATUS_FILTERS.map((filter) => {
                const isActive = statusFilter === filter;
                const config =
                  filter === "ALL"
                    ? null
                    : APPLICATION_STATUS_CONFIG[filter];

                return (
                  <button
                    key={filter}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setStatusFilter(filter)}
                    className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3 text-xs font-medium transition-colors sm:min-h-10 ${
                      isActive
                        ? "border-brand-blue bg-brand-blue text-white shadow-sm"
                        : "border-border bg-card text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {config && (
                      <span
                        className={`h-2 w-2 rounded-full ${config.dotClass}`}
                        aria-hidden="true"
                      />
                    )}
                    {getFilterLabel(filter)}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {getFilterCount(filter)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {isLoading && (
            <div className="flex items-center justify-center py-16">
              <Loader message="Cargando postulaciones..." />
            </div>
          )}

          {!isLoading && !filtered.length && renderEmptyState()}

          {!isLoading &&
            filtered.length > 0 &&
            (isMobile ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((postulacion) => {
                  return (
                    <Card
                      key={postulacion.id}
                      className="group h-full overflow-hidden border border-border transition-all duration-300 hover:border-brand-gold hover:shadow-lg"
                    >
                      <CardContent className="flex h-full flex-col p-0">
                        <div className="flex shrink-0 flex-col items-center border-b border-border bg-linear-to-br from-card to-brand-gold/15 p-4 text-center">
                          <div className="mb-3 h-14 w-14 rounded-full bg-linear-to-br from-brand-gold to-brand-vermilion p-0.5">
                            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-card text-lg font-bold text-brand-gold-deep">
                              {postulacion.user?.profileImg ? (
                                <img
                                  src={postulacion.user.profileImg}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                getInitials(postulacion)
                              )}
                            </div>
                          </div>
                          <h3 className="line-clamp-2 max-w-full font-bold text-heading">
                            {getFullName(postulacion)}
                          </h3>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {getUsernameLabel(postulacion)}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-sm">
                            <span className="text-muted-foreground">
                              Cinturón:
                            </span>
                            <Badge
                              className={getBeltColor(
                                postulacion.currentRank?.belt || "",
                              )}
                            >
                              {postulacion.currentRank?.belt || "Sin grado"}
                            </Badge>
                            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                            <Badge
                              className={getBeltColor(
                                postulacion.ranks?.belt || "",
                              )}
                            >
                              {postulacion.ranks?.belt || "?"}
                            </Badge>
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col space-y-3 p-4">
                          <div className="flex items-center justify-between gap-2 text-sm">
                            <span className="shrink-0 text-muted-foreground">
                              Cédula:
                            </span>
                            <span className="truncate font-medium text-foreground">
                              {getUserInfo(postulacion).identification}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2 text-sm">
                            <span className="shrink-0 text-muted-foreground">
                              Arte marcial:
                            </span>
                            <span className="truncate font-medium text-foreground">
                              {getMartialArtName(postulacion)}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-2 text-sm">
                            <span className="shrink-0 text-muted-foreground">
                              Postulado por:
                            </span>
                            <span className="truncate font-medium text-foreground">
                              {getPersonName(postulacion.appliedBy)}
                            </span>
                          </div>

                          <div className="space-y-1.5 border-t border-border pt-3">
                            <span className="text-xs font-medium text-muted-foreground">
                              Estado de la postulación
                            </span>
                            {renderAction(postulacion)}
                          </div>

                          {isManagingResults && (
                            <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
                              <span className="shrink-0 text-muted-foreground">
                                Resultado:
                              </span>
                              {getApplicationStatus(
                                postulacion.authorizedStatus,
                              ) === "APPROVED" ? (
                                renderResultToggle(postulacion)
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  Requiere aprobación
                                </span>
                              )}
                            </div>
                          )}

                          {canApprove && (
                            <Button
                              variant="outline"
                              className="mt-auto h-11 w-full border-border text-muted-foreground hover:text-foreground"
                              onClick={() => openHistoryDialog(postulacion)}
                            >
                              <History data-icon="inline-start" />
                              Ver historial
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <TableComponent
                data={filtered}
                columns={tableColumns}
                containerClassName="overflow-x-auto"
                tableClassName="w-full min-w-[900px] table-fixed"
              />
            ))}
        </div>
      )}

      <Dialog
        open={statusDialogOpen}
        onOpenChange={(open) => {
          if (!open) closeStatusDialog();
        }}
      >
        <DialogContent className="max-w-md border-0 bg-card shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-foreground">
              Rechazar postulación
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {statusTarget &&
                `${getFullName(statusTarget)} · ${getMartialArtName(statusTarget)}`}
              <br />
              Escribe la razón por la que se rechaza esta postulación.
            </DialogDescription>
          </DialogHeader>

          {statusTarget && (
            <div className="space-y-4">
              <div className="space-y-2 border-t border-border pt-4">
                <Label htmlFor="rejectionReason">Razón del rechazo</Label>
                <Textarea
                  id="rejectionReason"
                  value={rejectionReason}
                  onChange={(e) => {
                    setRejectionReason(e.target.value);
                    if (reasonError) setReasonError("");
                  }}
                  placeholder="Indica por qué se rechaza esta postulación..."
                  className="min-h-24"
                />
                {reasonError && (
                  <p className="text-sm text-destructive">{reasonError}</p>
                )}
                <Button
                  variant="destructive"
                  className="h-11 w-full"
                  disabled={
                    isRejecting || isAuthorizing || !rejectionReason.trim()
                  }
                  onClick={handleRejectConfirm}
                >
                  {isRejecting
                    ? "Rechazando..."
                    : "Rechazar postulación"}
                </Button>
                {rejectDate && (
                  <p className="text-xs text-muted-foreground">
                    Fecha de rechazo: {dateFormatterIntoLong(rejectDate)}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="mt-4 flex justify-end border-t border-border pt-4">
            <Button
              variant="ghost"
              className="h-10"
              onClick={closeStatusDialog}
            >
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <StatusHistoryDialog
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        student={historyTarget}
      />
    </>
  );
}
