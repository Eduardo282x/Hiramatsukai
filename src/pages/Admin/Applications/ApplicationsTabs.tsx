import { TabItem } from "@/components/tabs/TabsComponent";
import { Calendar, Users } from "lucide-react";

export type TabType = 'examenes' | 'postulaciones';

export const applicationsTabs: TabItem<TabType>[] = [
    {
        value: "examenes",
        label: "Próximos Exámenes",
        icon: <Calendar className="h-4 w-4" />,
    },
    {
        value: "postulaciones",
        label: "Postulaciones",
        icon: <Users className="h-4 w-4" />,
    },
];
