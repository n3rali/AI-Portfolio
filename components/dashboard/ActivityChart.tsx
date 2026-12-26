"use client";

import { pieColors } from "@/lib/chart-colors";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const tooltipStyle = {
  background: "#18222f",
  border: "1px solid #27272a",
  borderRadius: 10,
  fontSize: 12,
  color: "#edf1f7",
};

const accent = "#f0b43c";
const accent2 = "#8db4d9";

export function ActivityAreaChart({
  data,
}: {
  data: { label: string; count: number }[];
}) {
  return (
    <div className="h-[220px] w-full">
      <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity={0.35} />
            <stop offset="100%" stopColor={accent} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#263247" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#9aa7ba" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#9aa7ba" }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: "#263247" }} />
        <Area
          type="monotone"
          dataKey="count"
          stroke={accent}
          strokeWidth={2}
          fill="url(#activityFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
    </div>
  );
}

export function ActivityBarChart({
  data,
}: {
  data: { label: string; count: number }[];
}) {
  return (
    <div className="h-[220px] w-full">
      <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#263247" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#9aa7ba" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#9aa7ba" }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(240,180,60,0.08)" }} />
        <Bar dataKey="count" radius={[4, 4, 0, 0]} fill={accent2} />
      </BarChart>
    </ResponsiveContainer>
    </div>
  );
}


export function ContributionPieChart({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  return (
    <div className="h-[220px] w-full">
      <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Tooltip contentStyle={tooltipStyle} />
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={56}
          outerRadius={84}
          paddingAngle={2}
          strokeWidth={0}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={pieColors[i % pieColors.length]} />
          ))}
        </Pie>
      </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
