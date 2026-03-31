"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { fetchJson } from "@/lib/api";

type PresignResponse = {
  uploadUrl: string;
  storageKey: string;
  publicUrl: string | null;
};

export function UploadForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Video</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="grid gap-4"
          onSubmit={async (event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            const file = formData.get("file");

            if (!(file instanceof File)) {
              setMessage("Select a video file first.");
              return;
            }

            setIsSubmitting(true);
            setMessage(null);

            try {
              const presign = await fetchJson<PresignResponse>("/api/uploads/presign", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  filename: file.name,
                  contentType: file.type || "video/mp4",
                }),
              });

              await fetch(presign.uploadUrl, {
                method: "PUT",
                headers: {
                  "Content-Type": file.type || "video/mp4",
                },
                body: file,
              });

              await fetchJson("/api/ingest/manual", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  title: formData.get("title"),
                  description: formData.get("description"),
                  storageKey: presign.storageKey,
                  originalFilename: file.name,
                  mimeType: file.type || "video/mp4",
                  fileSizeBytes: file.size,
                  sourceName: formData.get("sourceName"),
                  attributionUrl: formData.get("attributionUrl"),
                  licenseType: formData.get("licenseType"),
                  tags: String(formData.get("tags") ?? "")
                    .split(",")
                    .map((tag) => tag.trim().toLowerCase())
                    .filter(Boolean),
                }),
              });

              setMessage("Upload queued for processing.");
              event.currentTarget.reset();
            } catch (error) {
              setMessage(error instanceof Error ? error.message : "Upload failed.");
            } finally {
              setIsSubmitting(false);
            }
          }}
        >
          <Input name="title" placeholder="Title" required />
          <Input name="description" placeholder="Description" />
          <Input name="sourceName" placeholder="Source label" />
          <Input name="attributionUrl" placeholder="Attribution URL" type="url" />
          <Input name="tags" placeholder="Comma-separated tags" />
          <Select defaultValue="OWNED" name="licenseType">
            <option value="OWNED">Owned</option>
            <option value="LICENSED">Licensed</option>
            <option value="USER_SUBMITTED">User Submitted</option>
            <option value="PARTNER_PROVIDED">Partner Provided</option>
            <option value="UNKNOWN">Unknown</option>
          </Select>
          <Input accept="video/*" name="file" required type="file" />
          <Button disabled={isSubmitting} type="submit">
            {isSubmitting ? "Uploading..." : "Upload"}
          </Button>
          {message ? <p className="text-sm text-slate-600">{message}</p> : null}
        </form>
      </CardContent>
    </Card>
  );
}
