"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export function DeleteDiagnosisButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function remove() {
    if (!window.confirm("Delete this diagnosis and its stored log? This cannot be undone.")) return;
    setBusy(true);
    const { error } = await createClient().from("diagnoses").delete().eq("id", id);
    setBusy(false);
    if (error) return void toast.error("Could not delete this diagnosis.");
    toast.success("Diagnosis deleted");
    router.refresh();
  }
  return (
    <Button type="button" variant="ghost" size="icon" onClick={remove} disabled={busy} aria-label="Delete diagnosis" title="Delete">
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}

export function UnsaveButton({ diagnosisId }: { diagnosisId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function unsave() {
    setBusy(true);
    const res = await fetch(`/api/diagnoses/${diagnosisId}/save`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) return void toast.error("Could not remove this saved fix.");
    toast.success("Removed from saved fixes");
    router.refresh();
  }
  return <Button type="button" variant="outline" size="sm" onClick={unsave} disabled={busy}>Remove</Button>;
}
