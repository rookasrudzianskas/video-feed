import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AdminDashboard({
  summary,
}: {
  summary: {
    totalVideos: number;
    queued: number;
    processing: number;
    readyUnpublished: number;
    published: number;
    failed: number;
  };
}) {
  const items = [
    { label: "Total", value: summary.totalVideos },
    { label: "Queued", value: summary.queued },
    { label: "Processing", value: summary.processing },
    { label: "Ready / Unpublished", value: summary.readyUnpublished },
    { label: "Published", value: summary.published },
    { label: "Failed", value: summary.failed },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <Card key={item.label}>
          <CardHeader>
            <CardTitle>{item.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-semibold tracking-tight">{item.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
