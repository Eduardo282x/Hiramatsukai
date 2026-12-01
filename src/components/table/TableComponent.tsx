import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useState } from "react";
import { SortDirection, SortState } from "@/helpers/sort";

export interface Column<T> {
    header: string;
    accessor?: keyof T;
    orderBy?: string;
    render?: (row: T) => React.ReactNode;
    className?: string;
    headerClassName?: string;
}

interface TableComponentProps<T> {
    data: T[];
    columns: Column<T>[];
    onRowClick?: (row: T) => void;
    rowClassName?: (row: T) => string;
    loading?: boolean;
    skeletonRows?: number;
    sort?: SortState;
    onSortChange?: (sort: SortState) => void;
    containerClassName?: string;
    tableClassName?: string;
}

function nextSort(orderBy: string, current: SortState): SortState {
    if (current.field !== orderBy) {
        return { field: orderBy, direction: "asc" as SortDirection };
    }

    if (current.direction === "asc") {
        return { field: orderBy, direction: "desc" as SortDirection };
    }

    return { field: null, direction: null };
}

export function TableComponent<T>({ data, columns, onRowClick, rowClassName, loading, skeletonRows = 5, sort, onSortChange, containerClassName = "overflow-x-auto", tableClassName = "" }: TableComponentProps<T>) {

    const [internalSort, setInternalSort] = useState<SortState>({ field: null, direction: null });

    const activeSort = sort ?? internalSort;

    const handleSort = (orderBy: string) => {
        const next = nextSort(orderBy, activeSort);

        if (sort && onSortChange) {
            onSortChange(next);
        } else {
            setInternalSort(next);
        }
    };

    return (
        <div className={`rounded-lg border border-border bg-card shadow-sm ${containerClassName}`}>
            <Table className={tableClassName}>
                <TableHeader className="bg-muted/60">
                    <TableRow className="border-border">
                        {columns.map((col, i) => (
                            <TableHead
                                key={i}
                                className={`whitespace-nowrap py-3 font-semibold text-foreground sm:py-4 ${col.headerClassName ?? ""}`}
                            >
                                {col.orderBy ?
                                    <button
                                        type="button"
                                        onClick={() => handleSort(col.orderBy!)}
                                        className={`flex cursor-pointer items-center gap-1.5 select-none transition-colors hover:text-brand-gold-deep ${activeSort.field === col.orderBy ? "text-brand-gold-deep" : ""}`}
                                    >
                                        {col.header}
                                        {activeSort.field === col.orderBy && activeSort.direction === "asc" ? (
                                            <ArrowUp className="h-3.5 w-3.5" />
                                        ) : activeSort.field === col.orderBy && activeSort.direction === "desc" ? (
                                            <ArrowDown className="h-3.5 w-3.5" />
                                        ) : (
                                            <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                                        )}
                                    </button>
                                    :
                                    col.header
                                }
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {loading ? (
                        Array.from({ length: skeletonRows }).map((_, rowIndex) => (
                            <TableRow key={`skeleton-${rowIndex}`}>
                                {columns.map((_, colIndex) => (
                                    <TableCell key={colIndex} className="py-4">
                                        <Skeleton className="h-4 w-3/4" />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : (
                        data.map((row, rowIndex) => (
                            <TableRow
                                key={rowIndex}
                                onClick={() => onRowClick?.(row)}
                                className={`border-b border-border transition-colors hover:bg-muted/50 ${onRowClick ? "cursor-pointer" : ""} ${rowClassName ? rowClassName(row) : ""}`}
                            >
                                {columns.map((col, colIndex) => (
                                    <TableCell key={colIndex} className={`py-4 ${col.className ?? ""}`}>

                                        {col.render
                                            ? col.render(row)
                                            : col.accessor
                                                ? String(row[col.accessor] ?? "")
                                                : null}

                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
