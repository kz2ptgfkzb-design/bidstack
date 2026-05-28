const GRADIENTS = [
  "from-sky-400 to-violet-500",
  "from-emerald-400 to-teal-500",
  "from-orange-400 to-pink-500",
  "from-indigo-400 to-purple-500",
  "from-amber-400 to-red-500",
  "from-cyan-400 to-blue-500",
  "from-rose-400 to-fuchsia-500",
  "from-lime-400 to-green-500",
];

function gradientFor(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return GRADIENTS[Math.abs(h) % GRADIENTS.length];
}

function initialsFor(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function Avatar({
  name,
  size = "md",
}: {
  name: string;
  size?: "sm" | "md" | "lg";
}) {
  const dims = {
    sm: "h-6 w-6 text-[9px]",
    md: "h-8 w-8 text-[10px]",
    lg: "h-10 w-10 text-xs",
  }[size];
  return (
    <div
      className={`${dims} rounded-full bg-gradient-to-br ${gradientFor(name)} flex items-center justify-center font-bold text-white shrink-0`}
    >
      {initialsFor(name)}
    </div>
  );
}
