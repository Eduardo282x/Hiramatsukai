import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronDown } from "lucide-react";
import { ReactNode, useState } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";

export interface TabItem<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface TabsComponentProps<T extends string> {
  tabs: TabItem<T>[];
  activeTab: T;
  onChange: (tab: T) => void;
  className?: string;
}

export default function TabsComponent<T extends string>({
  tabs,
  activeTab,
  onChange,
  className = "",
}: TabsComponentProps<T>) {
  const isMobile = useMediaQuery("(max-width: 639px)");
  const [open, setOpen] = useState(false);
  const activeTabItem = tabs.find((tab) => tab.value === activeTab) ?? tabs[0];

  if (isMobile) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="secondary"
            aria-label="Cambiar sección"
            className={`h-12 w-full justify-between rounded-xl border border-border bg-card px-4 text-sm font-medium shadow-sm ${className}`}
          >
            <span className="flex min-w-0 items-center gap-2">
              {activeTabItem?.icon && (
                <span className="shrink-0 text-brand-gold-deep">
                  {activeTabItem.icon}
                </span>
              )}
              <span className="truncate">
                {activeTabItem?.label ?? "Secciones"}
              </span>
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          sideOffset={6}
          className="w-(--radix-popover-trigger-width) max-w-[calc(100vw-2rem)] p-2"
        >
          <div className="flex flex-col gap-1">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.value;

              return (
                <Button
                  key={tab.value}
                  variant={isActive ? "secondary" : "ghost"}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => {
                    onChange(tab.value);
                    setOpen(false);
                  }}
                  className={`min-h-12 w-full justify-start px-3 text-base ${
                    isActive
                      ? "bg-brand-blue text-white hover:bg-brand-blue-dark"
                      : "text-foreground hover:bg-accent"
                  }`}
                >
                  {tab.icon && <span className="shrink-0">{tab.icon}</span>}
                  <span className="truncate">{tab.label}</span>
                  {isActive && <Check className="ml-auto h-4 w-4 shrink-0" />}
                </Button>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    );
  }

  return (
    <div
      className={`flex gap-2 overflow-x-auto rounded-xl border border-border bg-muted p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.value;

        return (
          <Button
            key={tab.value}
            variant={isActive ? "secondary" : "ghost"}
            onClick={() => onChange(tab.value)}
            aria-pressed={isActive}
            className={`min-h-11 shrink-0 rounded-lg px-3 text-xs transition-all duration-300 sm:flex-1 sm:px-4 sm:text-sm ${
              isActive
                ? "bg-brand-blue text-white shadow-md hover:bg-brand-blue-dark"
                : "text-foreground hover:bg-accent"
            }`}
          >
            {tab.icon && <span className="mr-2 shrink-0">{tab.icon}</span>}
            {tab.label}
          </Button>
        );
      })}
    </div>
  );
}
