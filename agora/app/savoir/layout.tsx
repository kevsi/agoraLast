import React from 'react';

export default function SavoirLayout({ children }: { children: React.ReactNode }) {
  return (
    <section className="py-8">
      <div className="max-w-4xl mx-auto">{children}</div>
    </section>
  );
}
