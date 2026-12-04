import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Users, Shield } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/shared/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { adminApi } from "@/api/admin";
import { formatDate } from "@/lib/utils";

export default function AdminUsers() {
  const [query, setQuery] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-users"],
    queryFn: adminApi.listUsers,
    retry: false,
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = query.toLowerCase();
    return data.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }, [data, query]);

  return (
    <div className="space-y-6">
      <Input
        icon={<Search className="h-4 w-4" />}
        placeholder="Search users by name or email…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="max-w-md"
      />

      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-neutral-500">
          <Spinner /> Loading users…
        </div>
      )}

      {isError && (
        <EmptyState
          icon={Users}
          title="User list isn't available yet"
          description="GET /admin/users is still a NotImplementedError stub in admin_routes.py. This table is ready to render UserOut[] the moment that route ships."
        />
      )}

      {!isLoading && !isError && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-left text-xs uppercase tracking-wide text-neutral-500">
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} />
                        <div>
                          <p className="font-medium text-neutral-100">{u.name}</p>
                          <p className="text-xs text-neutral-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={u.role === "admin" ? "violet" : "neutral"}>
                        <Shield className="mr-1 h-3 w-3" /> {u.role}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-neutral-500">{formatDate(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="py-10">
              <EmptyState icon={Search} title="No users match your search" />
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
