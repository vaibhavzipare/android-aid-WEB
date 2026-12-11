"use client";

import { useMutation } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { ProfileSchema } from "@/lib/validation";

interface Props { userId: string; email: string; username: string; avatarUrl: string; level: string }

export function ProfileForm(props: Props) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [username, setUsername] = useState(props.username);
  const [avatar, setAvatar] = useState(props.avatarUrl);
  const [level, setLevel] = useState(props.level);

  const save = useMutation({
    mutationFn: async () => {
      const parsed = ProfileSchema.safeParse({ username, avatar_url: avatar, experience_level: level });
      if (!parsed.success) throw new Error(parsed.error.issues[0].message);
      const { error } = await supabase.from("profiles").upsert({
        id: props.userId,
        username: parsed.data.username ?? null,
        avatar_url: parsed.data.avatar_url ?? null,
        experience_level: parsed.data.experience_level ?? null,
      });
      if (error?.code === "23505") throw new Error("That username is already taken.");
      if (error) throw new Error("Could not save your profile. Please try again.");
    },
    onSuccess: () => { toast.success("Profile saved"); router.refresh(); },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <form className="max-w-md space-y-4" onSubmit={(e) => { e.preventDefault(); save.mutate(); }} noValidate>
      <div>
        <label htmlFor="p-email" className="mb-1 block text-sm font-medium">Email</label>
        <Input id="p-email" value={props.email} disabled readOnly />
      </div>
      <div>
        <label htmlFor="p-username" className="mb-1 block text-sm font-medium">Username</label>
        <Input id="p-username" value={username} onChange={(e) => setUsername(e.target.value)} maxLength={30} placeholder="your_name" autoComplete="username" />
      </div>
      <div>
        <label htmlFor="p-level" className="mb-1 block text-sm font-medium">Experience level</label>
        <Select id="p-level" value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">Prefer not to say</option><option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option><option value="advanced">Advanced</option>
        </Select>
      </div>
      <div>
        <label htmlFor="p-avatar" className="mb-1 block text-sm font-medium">Avatar URL (https)</label>
        <Input id="p-avatar" value={avatar} onChange={(e) => setAvatar(e.target.value)} maxLength={300} placeholder="https://..." inputMode="url" />
        {avatar.startsWith("https://") && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatar} alt="Avatar preview" referrerPolicy="no-referrer" className="mt-2 h-12 w-12 rounded-full border object-cover" />
        )}
      </div>
      <Button type="submit" disabled={save.isPending}>
        {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save profile
      </Button>
    </form>
  );
}
