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
  ChevronDown,
  ChevronRight,
  Search,
  User,
  Users,
  ClipboardCheck,
  CheckCircle,
  Clock,
  XCircle,
} from "lucide-react";
import { Loader } from "@/components/spinner/Loader";
import { TableComponent, Column } from "@/components/table/TableComponent";
import {
  useAuthorizeAppliedStudent,
  useRejectAppliedStudent,
  useSaveExam,
} from "@/hooks/useActivities";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { dateFormatterIntoLong } from "@/helpers/formatter";
import { IActivity, IAppliedStudent } from "@/services/activities/activity.interface";
import { useUserData } from "@/helpers/token";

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

type AppliedStudentUser = IAppliedStudent["user"] & {
  identification?: string;
  username?: string;
};

type ApplicationStatus = "Aprobado" | "Rechazado" | "En espera";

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
  const { mutate: authorize, isPending: isAuthorizing } = useAuthorizeAppliedStudent();
  const { mutate: reject, isPending: isRejecting } = useRejectAppliedStudent();

  const userData = useUserData();
  const canManage = !userData?.roles.some(({ rol }) => rol === "Estudiante");
  const canApprove =
    userData?.roles.some(
      ({ rol }) => rol === "Administrador" || rol === "Líder Maestro",
    ) ?? false;
  const isMobile = useMediaQuery("(max-width: 639px)");

  const [manageDialogOpen, setManageDialogOpen] = useState(false);
  const [manageActivity, setManageActivity] = useState<{ id: number; name?: string; date?: Date } | null>(null);
  const [examStatuses, setExamStatuses] = useState<
    Record<string, "Aprobado" | "Reprobado">
  >({});
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState<IAppliedStudent | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectDate, setRejectDate] = useState<Date | null>(null);
  const [reasonError, setReasonError] = useState("");

  const filtered = useMemo(
    () =>
      appliedStudents.filter((p: IAppliedStudent) => {
        if (!searchTerm) return true;
        const fullName = `${p.user?.name ?? ""} ${p.user?.lastName ?? ""}`.toLowerCase();
        return fullName.includes(searchTerm.toLowerCase());
      }),
    [appliedStudents, searchTerm],
  );

  const activeExam = useMemo(() => {
    return [...upcomingExams].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    )[0];
  }, [upcomingExams]);
  const activeActivityId = activeExam?.id;

  const openManageDialog = (activityId: number) => {
    const studentsForActivity = appliedStudents.filter(
      (s: IAppliedStudent) => s.activityId === activityId,
    );
    const activity = studentsForActivity[0]?.activity;
    if (!activity) return;

    const initialStatuses: Record<string, "Aprobado" | "Reprobado"> = {};
    for (const s of studentsForActivity) {
      const key = `${s.userId}-${s.martialArtId}`;
      initialStatuses[key] = "Aprobado";
    }

    setManageActivity({ ...activity, id: activityId });
    setExamStatuses(initialStatuses);
    setManageDialogOpen(true);
  };

  const toggleExamStatus = (key: string) => {
    setExamStatuses((prev) => ({
      ...prev,
      [key]: prev[key] === "Aprobado" ? "Reprobado" : "Aprobado",
    }));
  };

  const handleSaveResults = async () => {
    if (!manageActivity) return;

    const studentsForActivity = appliedStudents.filter(
      (s: IAppliedStudent) => s.activityId === manageActivity.id,
    );

    const exams = studentsForActivity.map((s: IAppliedStudent) => {
      const key = `${s.userId}-${s.martialArtId}`;
      return {
        userId: s.userId,
        martialArtId: s.martialArtId,
        status: examStatuses[key] || "Aprobado",
      };
    });

    await saveExam({ exams });
    setManageDialogOpen(false);
    setManageActivity(null);
  };

  const canManageActiveExam = canManage && Boolean(activeExam);

  const getFullName = (student: IAppliedStudent) =>
    `${student.user?.name ?? ""} ${student.user?.lastName ?? ""}`.trim() || "—";

  const getMartialArtName = (student: IAppliedStudent) =>
    martialArtsMap[student.ranks?.martialArtId ?? student.martialArtId] || "—";

  const getApplicationStatus = (student: IAppliedStudent): ApplicationStatus => {
    if (student.authorized === true) return "Aprobado";
    if (student.rejectedAt) return "Rechazado";
    return "En espera";
  };

  const getUserInfo = (student: IAppliedStudent) => {
    const user = student.user as AppliedStudentUser | undefined;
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

  const renderAction = (student: IAppliedStudent) => {
    const status = getApplicationStatus(student);
    const StatusIcon =
      status === "Aprobado" ? CheckCircle : status === "Rechazado" ? XCircle : Clock;
    const dotClass =
      status === "Aprobado"
        ? "bg-green-500"
        : status === "Rechazado"
          ? "bg-red-500"
          : "bg-muted-foreground/50";

    const trigger = (
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canApprove || isAuthorizing || isRejecting}
          aria-label={`Abrir acciones de la postulación de ${getFullName(student)}`}
          className="h-8 w-full min-w-0 justify-center gap-1.5 whitespace-nowrap px-2 text-xs"
        >
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotClass}`} aria-hidden="true" />
          Abrir
          <ChevronDown className="h-3.5 w-3.5 shrink-0" />
        </Button>
      </DropdownMenuTrigger>
    );

    return (
      <DropdownMenu>
        {status === "Rechazado" && student.rejectedAt ? (
          <Tooltip>
            <TooltipTrigger asChild>{trigger}</TooltipTrigger>
            <TooltipContent
              side="top"
              className="max-w-64 whitespace-normal text-left"
            >
              <p className="font-medium">
                Rechazado el {dateFormatterIntoLong(student.rejectedAt)}
              </p>
              <p>{student.rejectionReason || "Sin razón registrada."}</p>
            </TooltipContent>
          </Tooltip>
        ) : (
          trigger
        )}

        <DropdownMenuContent
          align="end"
          sideOffset={6}
          className="w-56 rounded-xl border-border bg-card p-1.5 shadow-xl"
        >
          <DropdownMenuLabel className="px-2 py-2">
            <p className="truncate font-medium text-foreground">
              {getFullName(student)}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <StatusIcon className="h-3.5 w-3.5" />
              Estado: {status}
            </p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-green-700 focus:bg-green-50 focus:text-green-800"
            disabled={!canApprove || isAuthorizing || isRejecting}
            onSelect={() => authorize(student.id)}
          >
            <CheckCircle className="h-4 w-4 text-green-600" />
            Aprobar postulación
          </DropdownMenuItem>
          <DropdownMenuItem
            variant="destructive"
            disabled={!canApprove || isAuthorizing || isRejecting}
            onSelect={() => openRejectDialog(student)}
          >
            <XCircle className="h-4 w-4" />
            Rechazar postulación
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const tableColumns: Column<IAppliedStudent>[] = [
    {
      header: "Postulante",
      headerClassName: "w-[22%] min-w-0",
      className: "w-[22%] min-w-0",
      render: (s) => (
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-linear-to-br from-brand-gold to-brand-vermilion p-0.5">
            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-card text-xs font-bold text-brand-gold-deep">
              {s.user?.profileImg ? (
                <img
                  src={s.user.profileImg}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(s)
              )}
            </div>
          </div>
          <div className="min-w-0">
            <p
              className="truncate font-medium text-foreground"
              title={getFullName(s)}
            >
              {getFullName(s)}
            </p>
            <p
              className="truncate text-xs text-muted-foreground"
              title={getUsernameLabel(s)}
            >
              {getUsernameLabel(s)}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: "Cédula",
      headerClassName: "w-[14%] min-w-0",
      className: "w-[14%] min-w-0",
      render: (s) => (
        <span className="block max-w-full truncate text-sm text-muted-foreground">
          {getUserInfo(s).identification}
        </span>
      ),
    },
    {
      header: "Arte marcial",
      headerClassName: "w-[16%] min-w-0",
      className: "w-[16%] min-w-0",
      render: (s) => (
        <span className="block max-w-full truncate text-sm">
          {getMartialArtName(s)}
        </span>
      ),
    },
    {
      header: "Cinturon",
      headerClassName: "w-[28%] min-w-0 [white-space:normal]",
      className: "w-[28%] min-w-0",
      render: (s) => (
        <div className="flex min-w-0 items-center gap-1.5">
          <Badge
            variant="outline"
            className={`shrink-0 text-xs ${getBeltColor(s.currentRank?.belt || "")}`}
          >
            {s.currentRank?.belt || "Sin grado"}
          </Badge>
          <span className="shrink-0 text-muted-foreground" aria-label="a presentar">
            →
          </span>
          <Badge
            variant="outline"
            className={`min-w-0 truncate text-xs font-bold ${getBeltColor(s.ranks?.belt || "")}`}
          >
            {s.ranks?.belt || "?"}
          </Badge>
        </div>
      ),
    },
    {
      header: "Postulación",
      headerClassName: "w-[20%] min-w-0 text-center",
      className: "w-[20%] min-w-0 text-center",
      render: (s) => (
        <div className="flex justify-center">{renderAction(s)}</div>
      ),
    },
  ];

  return (
    <>
      {activeTab === "postulaciones" && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <h2
                className="truncate font-semibold text-heading"
                title={activeExam?.name}
              >
                {activeExam?.name || "Examen"}
              </h2>
              {activeExam?.date && (
                <>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-muted-foreground">
                    {dateFormatterIntoLong(activeExam.date)}
                  </span>
                </>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {canManage && (
                <div className="relative w-full sm:w-72">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    aria-label="Buscar postulante"
                    placeholder="Buscar postulante..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="h-11 border-border bg-card pl-10 text-base"
                  />
                </div>
              )}
              {canManageActiveExam && activeActivityId && (
                <Button
                  variant="outline"
                  className="h-11 border-brand-gold/40 text-brand-gold-deep hover:bg-brand-gold/10 sm:h-10"
                  onClick={() => openManageDialog(activeActivityId)}
                >
                  <ClipboardCheck data-icon="inline-start" />
                  Gestionar
                </Button>
              )}
            </div>
          </div>

          {isLoading && (
            <div className="flex items-center justify-center py-16">
              <Loader message="Cargando postulaciones..." />
            </div>
          )}

          {!isLoading && !filtered.length && (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Users className="h-16 w-16 mb-4 text-border" />
              <p className="text-lg font-medium">
                No hay postulaciones activas
              </p>
              <p className="text-sm">
                Las postulaciones de alumnos aparecerán aquí.
              </p>
            </div>
          )}

          {!isLoading && filtered.length > 0 &&
            (isMobile ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filtered.map((postulacion: IAppliedStudent) => {
                const martialArtId =
                  postulacion.ranks?.martialArtId ??
                  postulacion.martialArtId;
                const martialArtName =
                  martialArtsMap[martialArtId] || "—";

                return (
                  <Card
                    key={postulacion.id}
                    className="h-full border border-border hover:border-brand-gold hover:shadow-lg transition-all duration-300 overflow-hidden group"
                  >
                    <CardContent className="flex flex-col h-full">
                      <div className="p-4 bg-linear-to-br from-card to-brand-gold/15 border-b border-border flex flex-col items-center text-center shrink-0">
                        <div className="h-14 w-14 rounded-full bg-linear-to-br from-brand-gold to-brand-vermilion p-0.5 mb-3">
                          <div className="h-full w-full overflow-hidden rounded-full bg-card flex items-center justify-center text-lg font-bold text-brand-gold-deep">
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
                        <h3 className="font-bold text-heading line-clamp-2 max-w-full">
                          {getFullName(postulacion)}
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {getUsernameLabel(postulacion)}
                        </p>
                        <div className="flex items-center gap-2 mt-2 flex-wrap justify-center text-sm">
                          <span className="text-muted-foreground">
                            Cinturon:
                          </span>
                          <Badge
                            className={getBeltColor(
                              postulacion.currentRank?.belt || "",
                            )}
                          >
                            {postulacion.currentRank?.belt || "Sin grado"}
                          </Badge>
                          <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <Badge
                            className={getBeltColor(
                              postulacion.ranks?.belt || "",
                            )}
                          >
                            {postulacion.ranks?.belt || "?"}
                          </Badge>
                        </div>
                      </div>

                      <div className="p-5 space-y-4 flex flex-col flex-1">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground flex-shrink-0">
                            Arte marcial:
                          </span>
                          <span className="font-medium text-foreground truncate">
                            {martialArtName}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground flex-shrink-0">
                            Cédula:
                          </span>
                          <span className="font-medium text-foreground truncate">
                            {getUserInfo(postulacion).identification}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground flex-shrink-0">
                            Acción:
                          </span>
                          <div className="min-w-0 flex-1 font-medium text-foreground">
                            {renderAction(postulacion)}
                          </div>
                        </div>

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
                containerClassName="overflow-hidden"
                tableClassName="w-full table-fixed"
              />
            ))}
        </div>
      )}

      <Dialog open={manageDialogOpen} onOpenChange={setManageDialogOpen}>
        <DialogContent className="flex max-w-2xl flex-col border-0 bg-card shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-foreground">
              Registrar Resultados
            </DialogTitle>
            {manageActivity && (
              <DialogDescription className="text-muted-foreground">
                {manageActivity.name} —{" "}
                {dateFormatterIntoLong(manageActivity.date ?? new Date())}
              </DialogDescription>
            )}
          </DialogHeader>

          <div className="-mx-4 flex-1 overflow-y-auto px-4 sm:-mx-6 sm:px-6">
            <div className="space-y-3 py-2">
              {manageActivity &&
                appliedStudents
                  .filter(
                    (s: IAppliedStudent) =>
                      s.activityId === manageActivity.id,
                  )
                  .map((student: IAppliedStudent) => {
                    const key = `${student.userId}-${student.martialArtId}`;
                    const martialArtId =
                      student.ranks?.martialArtId ??
                      student.martialArtId;
                    const martialArtName =
                      martialArtsMap[martialArtId] || "—";
                    const isApproved =
                      examStatuses[key] === "Aprobado";

                    return (
                      <div
                        key={student.id}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                          isApproved
                            ? "border-green-200 bg-green-50/30"
                            : "border-red-200 bg-red-50/30"
                        }`}
                        onClick={() => toggleExamStatus(key)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                                isApproved
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              <User className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-foreground truncate">
                                {student.user?.name}{" "}
                                {student.user?.lastName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {martialArtName}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 ml-3 flex-shrink-0">
                            <div className="hidden sm:flex items-center gap-1 text-sm">
                              <Badge
                                className={getBeltColor(
                                  student.currentRank?.belt ||
                                    "",
                                )}
                              >
                                {student.currentRank?.belt ||
                                  "?"}
                              </Badge>
                              <ChevronRight className="h-3 w-3 text-muted-foreground" />
                              <Badge
                                className={getBeltColor(
                                  student.ranks?.belt || "",
                                )}
                              >
                                {student.ranks?.belt || "?"}
                              </Badge>
                            </div>
                            <Badge
                              className={
                                isApproved
                                  ? "bg-green-100 text-green-800 border-green-200"
                                  : "bg-red-100 text-red-800 border-red-200"
                              }
                            >
                              {isApproved ? (
                                <>
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Aprobado
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Reprobado
                                </>
                              )}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    );
                  })}
            </div>
          </div>

          <div className="mt-4 flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              className="h-11 border-border text-foreground hover:bg-muted sm:h-9 sm:w-auto"
              onClick={() => {
                setManageDialogOpen(false);
                setManageActivity(null);
              }}
            >
              Cancelar
            </Button>
            <Button
              disabled={isSaving}
              className="h-11 bg-brand-blue text-white hover:bg-brand-blue-dark sm:h-9 sm:w-auto"
              onClick={handleSaveResults}
            >
              {isSaving ? "Guardando..." : "Guardar Resultados"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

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
                  disabled={isRejecting || isAuthorizing || !rejectionReason.trim()}
                  onClick={handleRejectConfirm}
                >
                  {isRejecting ? "Rechazando..." : "Rechazar postulación"}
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
            <Button variant="ghost" className="h-10" onClick={closeStatusDialog}>
              Cancelar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
