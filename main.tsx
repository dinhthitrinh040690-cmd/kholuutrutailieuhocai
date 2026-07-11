/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link2, Globe, Lock, Pin } from "lucide-react";
import { SystemStats } from "../types";

interface StatsProps {
  stats: SystemStats;
}

export default function Stats({ stats }: StatsProps) {
  const statItems = [
    {
      id: "stat-total",
      label: "Tổng liên kết",
      value: stats.total,
      color: "bg-blue-500/20 text-cyan-300 border-blue-500/30",
      icon: Link2,
    },
    {
      id: "stat-public",
      label: "Liên kết công khai",
      value: stats.publicCount,
      color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
      icon: Globe,
    },
    {
      id: "stat-private",
      label: "Liên kết riêng tư",
      value: stats.privateCount,
      color: "bg-amber-500/20 text-amber-300 border-amber-500/30",
      icon: Lock,
    },
    {
      id: "stat-pinned",
      label: "Đã ghim nổi bật",
      value: stats.pinnedCount,
      color: "bg-rose-500/20 text-rose-300 border-rose-500/30",
      icon: Pin,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {statItems.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.id}
            id={item.id}
            className="p-4 rounded-2xl bg-blue-950/40 border border-blue-800/40 shadow-xl flex items-center space-x-4 hover:bg-blue-950/60 hover:scale-[1.02] transition-all duration-200"
          >
            <div className={`p-3 rounded-xl ${item.color.split(" ")[0]} ${item.color.split(" ")[1]} flex items-center justify-center border ${item.color.split(" ")[2]}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-blue-300 uppercase tracking-wider">{item.label}</p>
              <h4 className="text-2xl font-black text-white tracking-tight mt-0.5">{item.value}</h4>
            </div>
          </div>
        );
      })}
    </div>
  );
}
