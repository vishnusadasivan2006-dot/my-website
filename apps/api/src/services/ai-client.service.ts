export async function inferWafer(imageKey: string) {
  const started = Date.now();
  const response = await fetch(`${process.env.AI_SERVICE_URL ?? 'http://localhost:8000'}/infer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageKey })
  });

  if (!response.ok) {
    return {
      defectClass: 'unknown',
      confidence: 0,
      modelVersion: 'fallback-v1',
      humanReview: true,
      inferenceLatency: Date.now() - started
    };
  }

  const json = await response.json();
  return { ...json, inferenceLatency: Date.now() - started };
}
