'use client';

import { dateRelative } from '@/lib/utils';

export function ArticleAuthor({
  article,
  size = 'sm',
}: {
  article: any;
  size?: 'sm' | 'md';
}) {
  const sm = size === 'sm';
  const fs = sm ? 12 : 13;

  // Article externe → affiche la source
  if (article.isExternal && article.sourceName) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: sm ? 5 : 8 }}>
        {article.sourceFavicon && (
          <img
            src={article.sourceFavicon}
            width={sm ? 13 : 16}
            height={sm ? 13 : 16}
            style={{ borderRadius: 3, objectFit: 'contain' }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
            alt={article.sourceName}
          />
        )}
        <span style={{ color: '#9ca3af', fontSize: fs, fontWeight: 600 }}>
          {article.sourceName}
        </span>
        <span style={{ color: '#374151', fontSize: 11 }}>·</span>
        <span style={{ color: '#4b5563', fontSize: sm ? 11 : 12 }}>
          {dateRelative(article.publishedAt ?? article.createdAt)}
        </span>
        {article.sourceUrl && (
          <>
            <span style={{ color: '#374151', fontSize: 11 }}>·</span>
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#6b7280',
                fontSize: sm ? 11 : 12,
                textDecoration: 'none',
              }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLAnchorElement).style.color = '#facc15')
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLAnchorElement).style.color = '#6b7280')
              }
            >
              Source ↗
            </a>
          </>
        )}
      </div>
    );
  }

  // Article externe sans sourceName → fallback
  if (article.isExternal) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: sm ? 5 : 8 }}>
        <div
          style={{
            width: sm ? 20 : 28,
            height: sm ? 20 : 28,
            borderRadius: '50%',
            background: '#374151',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: sm ? 9 : 11,
            fontWeight: 800,
          }}
        >
          📰
        </div>
        <span style={{ color: '#9ca3af', fontSize: fs, fontWeight: 600 }}>
          Source externe
        </span>
        <span style={{ color: '#374151', fontSize: 11 }}>·</span>
        <span style={{ color: '#4b5563', fontSize: sm ? 11 : 12 }}>
          {dateRelative(article.publishedAt ?? article.createdAt)}
        </span>
        {article.sourceUrl && (
          <>
            <span style={{ color: '#374151', fontSize: 11 }}>·</span>
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#6b7280',
                fontSize: sm ? 11 : 12,
                textDecoration: 'none',
              }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLAnchorElement).style.color = '#facc15')
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLAnchorElement).style.color = '#6b7280')
              }
            >
              Source ↗
            </a>
          </>
        )}
      </div>
    );
  }

  // Article AGORA → affiche l'auteur
  if (article.author) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: sm ? 5 : 8 }}>
        <div
          style={{
            width: sm ? 20 : 28,
            height: sm ? 20 : 28,
            borderRadius: '50%',
            background: '#1a1a1a',
            color: '#facc15',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: sm ? 9 : 11,
            fontWeight: 800,
          }}
        >
          {article.author.username?.slice(0, 2).toUpperCase()}
        </div>
        <span style={{ color: 'white', fontSize: fs, fontWeight: 700 }}>
          @{article.author.username}
        </span>
        {(article.author.score ?? 0) > 0 && (
          <span
            style={{
              background: '#facc1520',
              border: '1px solid #facc1330',
              color: '#facc15',
              fontSize: 10,
              fontWeight: 800,
              padding: '1px 6px',
              borderRadius: 99,
            }}
          >
            {article.author.score}pts
          </span>
        )}
        <span style={{ color: '#374151', fontSize: 11 }}>·</span>
        <span style={{ color: '#4b5563', fontSize: sm ? 11 : 12 }}>
          {dateRelative(article.createdAt)}
        </span>
      </div>
    );
  }

  // Article AGORA sans auteur → affiche info générique
  if (!article.author && !article.isExternal) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: sm ? 5 : 8 }}>
        <div
          style={{
            width: sm ? 20 : 28,
            height: sm ? 20 : 28,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #facc15, #f59e0b)',
            color: '#030305',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: sm ? 9 : 11,
            fontWeight: 800,
          }}
        >
          AG
        </div>
        <span style={{ color: 'white', fontSize: fs, fontWeight: 700 }}>
          AGORA
        </span>
        <span style={{ color: '#374151', fontSize: 11 }}>·</span>
        <span style={{ color: '#4b5563', fontSize: sm ? 11 : 12 }}>
          {dateRelative(article.createdAt)}
        </span>
        {article.sourceName && article.sourceName !== 'Test System' && (
          <>
            <span style={{ color: '#374151', fontSize: 11 }}>·</span>
            <span style={{ color: '#9ca3af', fontSize: sm ? 11 : 12 }}>
              {article.sourceName}
            </span>
          </>
        )}
      </div>
    );
  }
}
