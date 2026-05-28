import { FilterPill, type FilterOption } from "./FilterPill";

export type FilterConfig = {
  iconName?: string;
  label: string;
  paramName: string;
  options: FilterOption[];
};

export function FilterBar({
  left,
  right,
}: {
  left: FilterConfig[];
  right?: FilterConfig[];
}) {
  return (
    <div className="border-b border-slate-800 bg-slate-950 px-8 pb-4 flex items-center gap-2 flex-wrap">
      {left.map((p) => (
        <FilterPill key={p.paramName} {...p} />
      ))}
      {right && right.length > 0 && (
        <div className="ml-auto flex items-center gap-2">
          {right.map((p) => (
            <FilterPill key={p.paramName} {...p} />
          ))}
        </div>
      )}
    </div>
  );
}
