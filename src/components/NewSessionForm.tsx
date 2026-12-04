import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { FileUp, Link2, Loader2, PenLine, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { extractFileText } from "@/lib/extract-file";
import { createStudySession } from "@/lib/study.functions";
import type { CreateSessionInput } from "@/lib/study";

type Mode = CreateSessionInput["kind"];
const MAX_FILE_BYTES = 25 * 1024 * 1024;

export function NewSessionForm() {
  const [mode, setMode] = useState<Mode>("file");
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [topic, setTopic] = useState("");
  const [focus, setFocus] = useState("");
  const [count, setCount] = useState("8");
  const create = useServerFn(createStudySession);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: async () => {
      const base = { count: Number(count) };
      if (mode === "file") {
        if (!file) throw new Error("Choose a file first.");
        if (file.size > MAX_FILE_BYTES) throw new Error("That file is too big. Use one under 25 MB.");
        let text: string;
        try {
          text = await extractFileText(file);
        } catch {
          throw new Error("That file couldn't be read. Try a PDF, Word document or text file.");
        }
        return create({
          data: { ...base, kind: "file", text: text.slice(0, 300_000), label: file.name.slice(0, 200), focus },
        });
      }
      if (mode === "link") {
        if (!url.trim()) throw new Error("Paste a link first.");
        return create({ data: { ...base, kind: "link", url: url.trim(), focus } });
      }
      if (topic.trim().length < 3) throw new Error("Describe what you want to study.");
      return create({ data: { ...base, kind: "prompt", focus: topic.trim() } });
    },
    onSuccess: async (result) => {
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ["sessions"] });
      void navigate({ to: "/session/$sessionId", params: { sessionId: result.id } });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Something went wrong."),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    mutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-5 shadow-paper sm:p-7">
      <h2 className="text-2xl font-semibold">Start a study session</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Give Recall something to study from and it writes the questions.
      </p>

      <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)} className="mt-5">
        <TabsList className="grid h-auto w-full grid-cols-3">
          <TabsTrigger value="file" className="gap-2 py-2">
            <FileUp className="size-4" aria-hidden="true" />
            Upload a file
          </TabsTrigger>
          <TabsTrigger value="link" className="gap-2 py-2">
            <Link2 className="size-4" aria-hidden="true" />
            Paste a link
          </TabsTrigger>
          <TabsTrigger value="prompt" className="gap-2 py-2">
            <PenLine className="size-4" aria-hidden="true" />
            Describe a topic
          </TabsTrigger>
        </TabsList>

        <TabsContent value="file" className="mt-4 space-y-2">
          <Label htmlFor="study-file">Your file</Label>
          <Input
            id="study-file"
            type="file"
            accept=".pdf,.docx,.txt,.md,.csv,.rtf,text/plain,application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="h-auto cursor-pointer py-2"
          />
          <p className="text-xs text-muted-foreground">PDF, Word (.docx) or text files, up to 25 MB.</p>
        </TabsContent>

        <TabsContent value="link" className="mt-4 space-y-2">
          <Label htmlFor="study-link">Link to a web page</Label>
          <Input
            id="study-link"
            type="url"
            inputMode="url"
            placeholder="https://en.wikipedia.org/wiki/Photosynthesis"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">Works with articles and other pages anyone can open.</p>
        </TabsContent>

        <TabsContent value="prompt" className="mt-4 space-y-2">
          <Label htmlFor="study-topic">What do you want to study?</Label>
          <Textarea
            id="study-topic"
            rows={3}
            maxLength={1000}
            placeholder="The causes of World War I, at a high-school level"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </TabsContent>
      </Tabs>

      <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
        {mode !== "prompt" ? (
          <div className="space-y-2">
            <Label htmlFor="study-focus">What should it focus on? (optional)</Label>
            <Input
              id="study-focus"
              maxLength={1000}
              placeholder="Only chapter 3, key dates and definitions"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
            />
          </div>
        ) : (
          <div className="hidden sm:block" />
        )}
        <div className="space-y-2">
          <Label htmlFor="study-count">Questions</Label>
          <Select value={count} onValueChange={setCount}>
            <SelectTrigger id="study-count">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5 questions</SelectItem>
              <SelectItem value="8">8 questions</SelectItem>
              <SelectItem value="12">12 questions</SelectItem>
              <SelectItem value="15">15 questions</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Sparkles aria-hidden="true" />}
          {mutation.isPending ? "Writing your questions…" : "Create study guide"}
        </Button>
        {mutation.isPending && (
          <p className="text-sm text-muted-foreground" role="status">
            This usually takes under a minute.
          </p>
        )}
      </div>
    </form>
  );
}
