"use client";

import { Card, CardContent } from "@/components/ui/card";
import React from "react";

export function Item({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <dt
        className="text-muted-foreground text-xs font-medium tracking-wide
          uppercase"
      >
        {label}
      </dt>
      <dd className="text-sm font-medium">{value}</dd>
    </div>
  );
}

export function Summary({
  title,
  value,
  icon,
}: {
  title: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div
      className="rounded-lg border-2 p-4 transition-colors
        hover:border-emerald-300 dark:hover:border-emerald-700"
    >
      <div className="mb-2 flex items-center justify-between">
        <div
          className="text-muted-foreground text-xs font-medium tracking-wide
            uppercase"
        >
          {title}
        </div>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </div>
      <div className="text-xl font-bold">{value}</div>
    </div>
  );
}

export function StatCard({
  icon,
  title,
  value,
}: {
  icon: React.ReactNode;
  title: string;
  value: React.ReactNode;
}) {
  return (
    <Card className={"border-2"}>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg p-2">{icon}</div>
          <div>
            <p
              className="text-muted-foreground text-xs font-medium tracking-wide
                uppercase"
            >
              {title}
            </p>
            <p className="mt-1 text-lg font-bold">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
