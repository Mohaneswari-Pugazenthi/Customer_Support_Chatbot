import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { RefreshCw, UploadCloud, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";
import { extractErrorMessage } from "@/api/client";
import { knowledgeBaseApi } from "@/api/knowledgeBase";

export default function AdminKnowledgeBase() {
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { push } = useToast();

  const uploadMutation = useMutation({
    mutationFn: (file: File) => knowledgeBaseApi.upload(file),
    onSuccess: () => {
      push("Document uploaded to the knowledge base.", "success");
      setPendingFile(null);
      if (fileRef.current) fileRef.current.value = "";
    },
    onError: (err) => push(extractErrorMessage(err, "Upload failed."), "error"),
  });

  const rebuildMutation = useMutation({
    mutationFn: knowledgeBaseApi.rebuild,
    onSuccess: () => push("Vector index rebuild started.", "success"),
    onError: (err) => push(extractErrorMessage(err, "Could not rebuild the index."), "error"),
  });

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload a document</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-neutral-500">
            Adds a new document to NovaMart's RAG pipeline via <code>POST /knowledge-base/upload</code>{" "}
            — wraps the existing <code>RAGPipeline.build_vector_database()</code> as-is.
          </p>
          <label
            htmlFor="kb-upload"
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-6 py-10 text-center transition-colors hover:border-emerald-500/30"
          >
            <UploadCloud className="h-6 w-6 text-emerald-400" />
            <p className="text-sm text-neutral-300">
              {pendingFile ? pendingFile.name : "Click to choose a file, or drag one here"}
            </p>
            <p className="text-xs text-neutral-600">PDF, DOCX, TXT, or Markdown</p>
            <input
              id="kb-upload"
              ref={fileRef}
              type="file"
              className="hidden"
              onChange={(e) => setPendingFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <Button
            className="w-full"
            disabled={!pendingFile}
            isLoading={uploadMutation.isPending}
            onClick={() => pendingFile && uploadMutation.mutate(pendingFile)}
          >
            <FileText className="h-4 w-4" /> Upload document
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Rebuild the vector index</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-neutral-500">
            Re-chunks and re-embeds every document in Chroma. Use this after uploading several
            documents in a row rather than after each one.
          </p>
          <Button
            variant="secondary"
            isLoading={rebuildMutation.isPending}
            onClick={() => rebuildMutation.mutate()}
          >
            <RefreshCw className="h-4 w-4" /> Rebuild index
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
