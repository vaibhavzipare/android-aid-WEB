export const EXAMPLE_ERRORS: { label: string; text: string }[] = [
  {
    label: "Duplicate class",
    text: "Execution failed for task ':app:checkDebugDuplicateClasses'.\n> Duplicate class kotlin.collections.jdk8.CollectionsJDK8Kt found in modules kotlin-stdlib-1.8.0 (org.jetbrains.kotlin:kotlin-stdlib:1.8.0) and kotlin-stdlib-jdk8-1.6.21 (org.jetbrains.kotlin:kotlin-stdlib-jdk8:1.6.21)",
  },
  {
    label: "NullPointerException",
    text: "java.lang.NullPointerException: Attempt to invoke virtual method 'int java.util.List.size()' on a null object reference\n    at com.example.app.MainActivity.onCreate(MainActivity.kt:42)",
  },
  {
    label: "Manifest merger",
    text: "Manifest merger failed with multiple errors, see logs\nAttribute application@allowBackup value=(false) from AndroidManifest.xml:9:9-36\nis also present at [com.lib:analytics:2.1] AndroidManifest.xml:12:9-35 value=(true).",
  },
  {
    label: "ADB no device",
    text: "adb: error: no devices/emulators found\nUnable to locate a connected device",
  },
];
