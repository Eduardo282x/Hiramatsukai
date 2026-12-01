import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import NextExams from "./NextExams/NextExams";
import NextExamDetail from "./NextExams/NextExamDetail";
import ApplyStudents from "./ApplyStudents/ApplyStudents";
import PostulationForm from "./PostulationForm/PostulationForm";
import { applicationsTabs, TabType } from "./ApplicationsTabs";
import TabsComponent from "@/components/tabs/TabsComponent";
import PageTransitionComponent from "@/components/PageTransitionComponent";
import { useUpcomingExams, useAppliedStudents } from "@/hooks/useActivities";
import { useDojoMartialArts } from "@/hooks/useDojos";
import { useApplicationsStore } from "@/stores/applications.store";
import { useUserData } from "@/helpers/token";
import { getBeltColor } from "@/helpers/belt";

// ================ COMPONENTES ================

export default function Applications() {

  const [activeTab, setActiveTab] = useState<TabType>('examenes');
  const [searchTerm, setSearchTerm] = useState('');

  const userData = useUserData();
  const isStudent = userData?.roles.some(({ rol }) => rol === "Estudiante");

  const validTabs = useMemo(() => applicationsTabs.map((t) => t.value), []);
  const safeActiveTab = validTabs.includes(activeTab) ? activeTab : validTabs[0];

  const { screen, openPostulationForm } = useApplicationsStore();
  const { upcomingExams, isLoading } = useUpcomingExams();
  const { appliedStudents, isLoading: isAppliedLoading } = useAppliedStudents();
  const { data: martialArts = [] } = useDojoMartialArts();

  const martialArtsMap = useMemo(() => {
    const map: Record<number, string> = {};
    for (const ma of martialArts) {
      map[ma.id] = ma.martialArt;
    }
    return map;
  }, [martialArts]);

  const renderSecondaryChildren = () => {
    if (screen === "postulationForm") return <PostulationForm />;
    if (screen === "nextExamDetail") return <NextExamDetail />;
    return null;
  };

  return (
    <div className="w-full h-full">

      <PageTransitionComponent
        primaryChildren={
          <div className="mx-auto w-full   p-3 sm:p-4 md:p-6">

            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <h1 className="text-2xl font-bold text-heading sm:text-3xl">
                  Sistema de Postulaciones
                </h1>
                <p className="mt-1 text-sm text-muted-foreground sm:mt-2 sm:text-base">
                  Gestiona próximos exámenes y postulaciones
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
                <TabsComponent
                  tabs={applicationsTabs}
                  activeTab={safeActiveTab}
                  onChange={setActiveTab}
                  className="w-full sm:w-[420px]"
                />
                {activeTab === "postulaciones" && !isStudent && (
                  <Button
                    variant="default"
                    className="h-11 w-full sm:h-10 sm:w-auto"
                    onClick={() => openPostulationForm()}
                  >
                    <Plus data-icon="inline-start" />
                    Nueva Postulación
                  </Button>
                )}
              </div>
            </div>

            {/* Contenido según pestaña */}
            <div className="space-y-6">
              {/* Pestaña: Próximos Exámenes */}
              {activeTab === 'examenes' && (
                <NextExams
                  setActiveTab={setActiveTab}
                  upcomingExams={upcomingExams}
                  // setSelectedExamen={setSelectedExamen}
                  isLoading={isLoading}
                />
              )}

              {/* Pestaña: Postulaciones */}
              <ApplyStudents
                activeTab={activeTab}
                appliedStudents={appliedStudents}
                isLoading={isAppliedLoading}
                getBeltColor={getBeltColor}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                martialArtsMap={martialArtsMap}
                upcomingExams={upcomingExams}
              />
            </div>

          </div>
        }

        secondaryChildren={renderSecondaryChildren()}

        toggle={screen === "postulationForm" || screen === "nextExamDetail"}
      />

    </div>
  );
}
