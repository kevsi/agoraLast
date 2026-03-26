// Centralisation gestion des erreurs
export function handleCrawlerError(logger: any, err: any, context = '') {
  logger.error(`[CrawlerError] ${context} : ${err?.message || err}`);
  // Ici, on pourrait notifier Sentry, Slack, etc.
}
