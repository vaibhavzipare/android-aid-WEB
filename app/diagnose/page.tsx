import type { Metadata } from "next";
import { DiagnoseForm } from "@/components/diagnose-form";

export const metadata: Metadata = {
  title: "Diagnose an Android error",
  description: "Paste a Gradle, Logcat, dependency, manifest or runtime error and get a step-by-step fix.",
};

export default function DiagnosePage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Diagnose an Android error</h1>
      <p className="mb-8 mt-2 text-muted-foreground">
        Paste a Gradle build error, Logcat output, stack trace or ADB message. You do not need an account to get a diagnosis.
      </p>
      <DiagnoseForm />
    </main>
  );
}
