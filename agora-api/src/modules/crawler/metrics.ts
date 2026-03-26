// Simple métriques pour observabilité
export const metrics = {
  articlesCrawled: 0,
  duplicateCount: 0,
  errorCount: 0,
  crawlDuration: 0,
};

export function logMetric(name: keyof typeof metrics, value: number) {
  metrics[name] += value;
  // Ici, on pourrait envoyer vers Prometheus, Datadog, etc.
  // console.log(`[METRIC] ${name}: ${metrics[name]}`);
}
