"use client";

import * as React from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export function CompareToggle() {
  const [enabled, setEnabled] = React.useState(false);

  return (
    <div className="flex items-center space-x-2">
      <Switch checked={enabled} onCheckedChange={setEnabled} id="compare" />
      <Label htmlFor="compare" className="text-sm">Compare</Label>
    </div>
  );
}
