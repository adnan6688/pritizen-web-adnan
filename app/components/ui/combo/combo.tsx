import { getInitials } from "@/app/server/services/combopack/combopack.utils";
import { Tag } from "lucide-react";

export function StatusBadge({
    status,
}: {
    status: string;
}) {
    const active = status === "active";

    return (
        <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${active
                ? "text-emerald-700"
                : "text-gray-500"
                }`}
        >
            <span
                className={`h-2 w-2 rounded-full ${active
                    ? "bg-emerald-500 ring-4 ring-emerald-500/15"
                    : "bg-gray-300 ring-4 ring-gray-300/30"
                    }`}
            />

            {active ? "Active" : "Inactive"}
        </span>
    );
}


export function BadgeChip({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <span className="inline-flex max-w-full items-center gap-1 rounded-md bg-[#E62E77]/10 px-2 py-0.5 text-xs font-semibold text-[#c71f62]">
            <Tag size={11} className="shrink-0" />
            <span className="truncate">{children}</span>
        </span>
    );
}



export function ComboAvatar({
    name,
    size = "md",
}: {
    name?: string;
    size?: "md" | "lg";
}) {
    return (
        <div
            className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-[#E62E77] to-[#ff7aa8] font-bold text-white shadow-[0_4px_12px_rgba(230,46,119,0.25)] ${size === "lg"
                ? "h-14 w-14 rounded-2xl text-lg"
                : "h-11 w-11 rounded-xl text-sm"
                }`}
        >
            {getInitials(name)}
        </div>
    );
}





export function DetailItem({
    label,
    value,
}: {
    label: string;
    value: React.ReactNode;
}) {
    return (
        <div className="min-w-0">
            <p className="mb-0.5 text-xs text-gray-400">
                {label}
            </p>

            <div className="break-words text-sm font-semibold text-[#2b2430]">
                {value}
            </div>
        </div>
    );
}



export function SectionTitle({
    icon,
    children,
    aside,
}: {
    icon: React.ReactNode;
    children: React.ReactNode;
    aside?: React.ReactNode;
}) {
    return (
        <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#2b2430]">
                <span className="text-[#E62E77]">
                    {icon}
                </span>

                {children}
            </h3>

            {aside}
        </div>
    );
}




export const focusRing =
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E62E77]/25";



export const primaryButton = `
    inline-flex items-center justify-center gap-2
    rounded-xl bg-[#E62E77] px-5 text-sm
    font-semibold text-white transition
    hover:bg-[#cc1f64] active:scale-[0.98]
    disabled:cursor-not-allowed disabled:opacity-50
    ${focusRing}
`;

export const secondaryButton = `
    inline-flex items-center justify-center gap-2
    rounded-xl border border-gray-200 bg-white
    px-4 text-sm font-semibold text-[#2b2430]
    transition hover:border-[#E62E77]
    hover:text-[#E62E77]
    disabled:cursor-not-allowed disabled:opacity-50
    ${focusRing}
`;


export function IconButton({
    label,
    onClick,
    children,
    tone = "neutral",
}: {
    label: string;
    onClick: (event: React.MouseEvent) => void;
    children: React.ReactNode;
    tone?: "neutral" | "brand";
}) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            onClick={onClick}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${focusRing} ${tone === "brand"
                ? "bg-[#E62E77]/10 text-[#E62E77] hover:bg-[#E62E77] hover:text-white"
                : "text-gray-500 hover:bg-gray-100 hover:text-[#2b2430]"
                }`}
        >
            {children}
        </button>
    );
}




export function Skeleton() {
    return (
        <div className="animate-pulse">
            {Array.from({ length: 6 }).map((_, i) => (
                <div
                    key={i}
                    className="flex items-center gap-4 border-b border-gray-100 px-4 py-4"
                >
                    <div className="h-11 w-11 rounded-xl bg-gray-200" />

                    <div className="flex-1 space-y-2">
                        <div className="h-3 w-40 rounded bg-gray-200" />
                        <div className="h-2.5 w-28 rounded bg-gray-100" />
                    </div>

                    <div className="hidden h-4 w-24 rounded bg-gray-200 sm:block" />
                </div>
            ))}
        </div>
    );
}





export function EmptyState({
    icon,
    title,
    text,
    action,
    tone = "brand",
}: {
    icon: React.ReactNode;
    title: string;
    text: string;
    action?: React.ReactNode;
    tone?: "brand" | "danger";
}) {
    return (
        <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
            <div
                className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${tone === "danger"
                        ? "bg-red-50 text-red-500"
                        : "bg-[#E62E77]/10 text-[#E62E77]"
                    }`}
            >
                {icon}
            </div>

            <h3 className="text-base font-bold text-[#2b2430]">
                {title}
            </h3>

            <p className="mt-1 max-w-sm text-sm text-gray-500">
                {text}
            </p>

            {action && (
                <div className="mt-5">{action}</div>
            )}
        </div>
    );
}




export function ModalShell({
    labelledBy,
    onClose,
    zIndex,
    maxWidth,
    children,
}: {
    labelledBy: string;
    onClose: () => void;
    zIndex: string;
    maxWidth: string;
    children: React.ReactNode;
}) {
    return (
        <div
            className={`fixed inset-0 ${zIndex} flex items-end justify-center bg-[#1d1720]/55 backdrop-blur-sm sm:items-center sm:p-5`}
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget
                ) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledBy}
                className={`flex max-h-[94vh] w-full ${maxWidth} flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl`}
            >
                {children}
            </div>
        </div>
    );
}
