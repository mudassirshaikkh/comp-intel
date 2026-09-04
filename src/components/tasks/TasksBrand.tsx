import Link from "next/link";

export default function TasksBrand() {
  return (
    <Link href="/tasks" className="flex items-center gap-2 shrink-0">
      <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 via-orange-500 to-fuchsia-600">
        <span className="h-2.5 w-2.5 rounded-full bg-black" />
      </span>
      <span className="text-sm font-semibold tracking-tight text-white">
        CompIntel <span className="text-white/40">/</span>{" "}
        <span className="bg-gradient-to-r from-orange-400 to-fuchsia-500 bg-clip-text text-transparent">
          Tasks
        </span>
      </span>
    </Link>
  );
}
