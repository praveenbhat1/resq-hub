"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { humanize } from "@/lib/constants";

// Chart palette — categorical, works in light & dark.
// Brand palette: signal, slate-teal, ochre, forest, plum, sand, rust, steel
const PALETTE = ["#e5482a", "#33667f", "#c98a1c", "#2f7a57", "#7a4b6e", "#b8a27a", "#9c3b22", "#6b7c8a"];
const SEVERITY_COLORS: Record<string, string> = {
  LOW: "#2f7a57",
  MEDIUM: "#c98a1c",
  HIGH: "#e5482a",
  CRITICAL: "#a1261a",
};

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 text-xs shadow-xl">
      {label && <p className="mb-1 font-medium">{humanize(label)}</p>}
      {payload.map((p: any, i: number) => (
        <p key={i} className="text-muted-foreground">
          <span className="font-semibold text-foreground">{p.value}</span>{" "}
          {humanize(p.name)}
        </p>
      ))}
    </div>
  );
}

export function TrendChart({ data }: { data: { label: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="trend" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e5482a" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#e5482a" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} stroke="hsl(var(--muted-foreground))" />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} stroke="hsl(var(--muted-foreground))" width={40} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: "hsl(var(--border))" }} />
        <Area type="monotone" dataKey="count" name="reports" stroke="#e5482a" strokeWidth={2.5} fill="url(#trend)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function CategoryBar({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 10, right: 8, left: -20, bottom: 0 }}>
        <XAxis dataKey="name" tickFormatter={(v) => humanize(v).slice(0, 8)} tickLine={false} axisLine={false} fontSize={11} stroke="hsl(var(--muted-foreground))" />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} stroke="hsl(var(--muted-foreground))" width={40} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: "hsl(var(--secondary))" }} />
        <Bar dataKey="value" name="count" radius={[6, 6, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={SEVERITY_COLORS[entry.name] || PALETTE[i % PALETTE.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DonutChart({ data }: { data: { name: string; value: number }[] }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <ResponsiveContainer width="100%" height={200} className="max-w-[200px]">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={2} stroke="none">
            {data.map((entry, i) => (
              <Cell key={i} fill={SEVERITY_COLORS[entry.name] || PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="grid flex-1 gap-2">
        {data.map((d, i) => (
          <div key={d.name} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: SEVERITY_COLORS[d.name] || PALETTE[i % PALETTE.length] }} />
              {humanize(d.name)}
            </span>
            <span className="font-medium text-muted-foreground">
              {d.value} · {total ? Math.round((d.value / total) * 100) : 0}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
