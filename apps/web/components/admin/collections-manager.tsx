"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { fetchJson } from "@/lib/api";

export function CollectionsManager({
  collections,
}: {
  collections: Array<{ id: string; name: string; slug: string; published: boolean }>;
}) {
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <Card>
        <CardHeader>
          <CardTitle>Create Collection</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-4"
            onSubmit={async (event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              try {
                await fetchJson("/api/admin/collections", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    name: formData.get("name"),
                    slug: formData.get("slug"),
                    description: formData.get("description"),
                    published: formData.get("published") === "on",
                  }),
                });
                setMessage("Collection saved.");
                event.currentTarget.reset();
              } catch (error) {
                setMessage(error instanceof Error ? error.message : "Save failed.");
              }
            }}
          >
            <Input name="name" placeholder="Collection name" required />
            <Input name="slug" placeholder="collection-slug" required />
            <Input name="description" placeholder="Description" />
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input name="published" type="checkbox" />
              Published
            </label>
            <Button type="submit">Create</Button>
          </form>
          {message ? <p className="mt-3 text-sm text-slate-600">{message}</p> : null}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Existing Collections</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {collections.map((collection) => (
            <div className="rounded-2xl border border-border p-4" key={collection.id}>
              <div className="font-medium">{collection.name}</div>
              <div className="text-sm text-slate-500">{collection.slug}</div>
              <div className="text-xs uppercase tracking-[0.14em] text-slate-400">{collection.published ? "Published" : "Draft"}</div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
