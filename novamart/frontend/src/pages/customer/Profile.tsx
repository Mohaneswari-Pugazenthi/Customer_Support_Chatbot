import { useForm } from "react-hook-form";
import { Mail, User as UserIcon, Shield, CalendarClock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { formatDate } from "@/lib/utils";

interface ProfileForm {
  name: string;
  email: string;
}

export default function Profile() {
  const { user } = useAuth();
  const { push } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileForm>({
    defaultValues: { name: user?.name ?? "", email: user?.email ?? "" },
  });

  const onSubmit = async () => {
    // No PATCH /auth/me endpoint exists yet — surfacing that clearly rather
    // than pretending the update succeeded.
    push("Profile updates aren't wired up on the backend yet.", "info");
  };

  if (!user) return null;

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardContent className="flex items-center gap-4">
          <Avatar name={user.name} className="h-16 w-16 text-lg" />
          <div>
            <h2 className="text-lg font-semibold text-neutral-100">{user.name}</h2>
            <p className="text-sm text-neutral-500">{user.email}</p>
            <div className="mt-2 flex items-center gap-2">
              <Badge tone="emerald">
                <Shield className="mr-1 h-3 w-3" /> {user.role}
              </Badge>
              <span className="flex items-center gap-1 text-xs text-neutral-600">
                <CalendarClock className="h-3 w-3" /> Joined {formatDate(user.created_at)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <h3 className="mb-4 text-sm font-semibold text-neutral-100">Personal information</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full name"
              icon={<UserIcon className="h-4 w-4" />}
              error={errors.name?.message}
              {...register("name", { required: "Name is required" })}
            />
            <Input
              label="Email"
              type="email"
              icon={<Mail className="h-4 w-4" />}
              error={errors.email?.message}
              {...register("email", { required: "Email is required" })}
            />
            <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
              Save changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
