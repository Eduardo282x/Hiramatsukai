import { useState } from "react";
import PageTransitionComponent from "@/components/PageTransitionComponent";
import TabsComponent from "@/components/tabs/TabsComponent";
import { useApplicationsStore } from "@/stores/applications.store";
import { getBeltColor } from "@/helpers/belt";
import ApplicationsHistory from "./History/ApplicationsHistory";
import ApplicationsStudentsHistory from "./Students/ApplicationsStudentsHistory";
import ExamDetail from "./History/ExamDetail";
import StudentDetail from "./Students/StudentDetail";
import { beltTestsTabs, BeltTestTabType } from "./BeltTestsTabs";

export default function BeltTests() {

  const [activeTab, setActiveTab] = useState<BeltTestTabType>("historial");

  const { screen } = useApplicationsStore();
  const isDetailOpen = screen === "examDetail" || screen === "studentDetail";

  const renderSecondaryChildren = () => {
    if (screen === "examDetail") return <ExamDetail />;
    if (screen === "studentDetail") return <StudentDetail />;
    return null;
  };

  return (
    <div className="w-full h-full">
      <PageTransitionComponent
        primaryChildren={
          <div className="mx-auto w-full p-3 sm:p-4 md:p-6">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-heading sm:text-3xl">Examenes</h1>
              <p className="mt-2 text-muted-foreground">
                Consulta el historial de exámenes y el progreso de los alumnos.
              </p>
            </div>

            <div className="mb-6">
              <TabsComponent
                tabs={beltTestsTabs}
                activeTab={activeTab}
                onChange={setActiveTab}
                className="w-full sm:max-w-3xl"
              />
            </div>

            <div className="space-y-6">
              <ApplicationsHistory
                activeTab={activeTab}
                getBeltColor={getBeltColor}
              />

              <ApplicationsStudentsHistory
                activeTab={activeTab}
                getBeltColor={getBeltColor}
              />
            </div>
          </div>
        }
        secondaryChildren={renderSecondaryChildren()}
        toggle={isDetailOpen}
      />
    </div>
  );
}
