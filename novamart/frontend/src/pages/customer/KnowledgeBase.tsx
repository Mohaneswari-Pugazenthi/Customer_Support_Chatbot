import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Search } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/shared/EmptyState";
import { Spinner } from "@/components/ui/Spinner";
import { knowledgeBaseApi } from "@/api/knowledgeBase";

export default function KnowledgeBase() {
  const [query, setQuery] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["knowledge-base"],
    queryFn: knowledgeBaseApi.list,
    retry: false,
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    if (!query.trim()) return data;
    const q = query.toLowerCase();
    return data.filter(
      (a) => a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q)
    );
  }, [data, query]);

  return (
    <div className="space-y-6">
      <Input
        icon={<Search className="h-4 w-4" />}
        placeholder="Search the knowledge base…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="max-w-md"
      />

      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-neutral-500">
          <Spinner /> Loading articles…
        </div>
      )}

      {isError && (
        <EmptyState
          icon={BookOpen}
          title="Knowledge base isn't connected yet"
          description="The /knowledge-base read endpoint hasn't been implemented on the backend yet (kb_routes.py currently only exposes admin upload/rebuild). In the meantime, ask the AI Chat assistant — it already searches the knowledge base for you."
        />
      )}

      {!isLoading && !isError && filtered.length === 0 && (
        <EmptyState icon={Search} title="No articles match your search" />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((article) => (
          <Card key={article.id} className="transition-colors hover:border-emerald-500/30">
            <CardContent>
              <div className="mb-2 flex items-center gap-2 text-emerald-400">
                <BookOpen className="h-4 w-4" />
                {article.category && (
                  <span className="text-xs uppercase tracking-wide text-neutral-500">
                    {article.category}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-semibold text-neutral-100">{article.title}</h3>
              <p className="mt-2 line-clamp-3 text-xs text-neutral-500">{article.content}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
