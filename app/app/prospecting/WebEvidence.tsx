"use client";
import { useState } from "react";
import { apiClient } from "@/lib/api/client";
import { Button } from "@/components/ui/button";

type Evidence = { results: { url: string; title: string; description: string }[]; at: string };
export function WebEvidence({ candidate }: { candidate: string }) {
  const [result, setResult] = useState<Evidence>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function search() {
    setBusy(true);
    setError("");
    try {
      const { data } = await apiClient.post<{ data: Evidence }>("/api/v1/prospecting", {
        action: "research",
        id: candidate,
      });
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "核查失败");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="w-full space-y-2">
      <Button variant="outline" size="sm" disabled={busy} onClick={search}>
        {busy ? "查询中…" : "检索公开资料（消耗搜索额度）"}
      </Button>
      {error && <p role="alert">{error}</p>}
      {result && (
        <section className="space-y-3 rounded-xl bg-muted/50 p-4 text-sm">
          <p>
            Brave Search · {new Date(result.at).toLocaleString("zh-CN")} · {result.results.length}{" "}
            条来源，需核实企业身份及原文
          </p>
          {result.results.map((r, i) => (
            <div className="break-words" key={i}>
              <a
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-primary"
              >
                {r.title} · {new URL(r.url).hostname} ↗
              </a>
              <p>{r.description}</p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
