import { TabItem } from "@/components/tabs/TabsComponent";
import { GraduationCap, History } from "lucide-react";

export type BeltTestTabType = "historial" | "alumnos";

export const beltTestsTabs: TabItem<BeltTestTabType>[] = [
    {
        value: "historial",
        label: "Historial",
        icon: <History className="h-4 w-4" />,
    },
    {
        value: "alumnos",
        label: "Alumnos",
        icon: <GraduationCap className="h-4 w-4" />,
    },
];
