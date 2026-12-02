import type { OrderStatus } from "@/app/types/commerce";

const statusLabels: Record<OrderStatus, string> = {
  placed: "Order placed",
  approved: "Approved",
  "handed-over": "Handed over",
  rejected: "Rejected",
};

const statusStyles: Record<OrderStatus, string> = {
  placed: "bg-[#f3eedc] text-[#81621c]",
  approved: "bg-[#eaf1dc] text-[#506b20]",
  "handed-over": "bg-[#e1f3e8] text-[#287344]",
  rejected: "bg-[#fbe9e6] text-[#a94336]",
};

export function OrderStatusBadge({
  status,
  size = "sm",
}: {
  status: OrderStatus;
  size?: "sm" | "md";
}) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 ${size === "md" ? "text-sm" : "text-xs"} font-extrabold ${statusStyles[status]}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {statusLabels[status]}
    </span>
  );
}

export function OrderStatusView({ status }: { status: OrderStatus }) {
  const stages: { status: OrderStatus; label: string }[] = status === "rejected"
    ? [
        { status: "placed", label: "Order placed" },
        { status: "rejected", label: "Rejected" },
      ]
    : [
        { status: "placed", label: "Order placed" },
        { status: "approved", label: "Approved" },
        { status: "handed-over", label: "Handed over" },
      ];
  const currentIndex = stages.findIndex((stage) => stage.status === status);

  return (
    <ol aria-label="Order progress" className="grid gap-3 sm:grid-cols-3">
      {stages.map((stage, index) => {
        const complete = index < currentIndex;
        const current = index === currentIndex;

        return (
          <li key={stage.status} className="flex items-center gap-3 sm:block">
            <span className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-extrabold ${complete || current ? "bg-[#a8cf45] text-[#1b211a]" : "bg-[#eef0e9] text-[#8b9086]"}`}>
              {complete ? "✓" : `0${index + 1}`}
            </span>
            <div className="sm:mt-2">
              <p className={`text-xs font-extrabold ${current ? "text-[#1b211a]" : "text-[#777d73]"}`}>{stage.label}</p>
              {current && <p className="mt-0.5 text-[10px] text-[#7e9d38]">Current status</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
