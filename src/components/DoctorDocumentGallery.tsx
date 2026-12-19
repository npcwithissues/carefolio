'use client';

import { useState } from 'react';
import { X, FileImage } from 'lucide-react';

export interface SignedDocThumbnail {
  id: string;
  doc_type: string;
  clinic_name: string | null;
  visit_date: string | null;
  signed_url: string;
}

export function DoctorDocumentGallery({
  docs,
}: {
  docs: SignedDocThumbnail[];
}) {
  const [selected, setSelected] = useState<SignedDocThumbnail | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {docs.map((doc) => (
          <button
            key={doc.id}
            type="button"
            onClick={() => setSelected(doc)}
            className="group text-left rounded-xl border border-hairline bg-raised/60 overflow-hidden hover:border-[#0f766e] transition-colors"
          >
            <div className="aspect-[4/3] bg-black/10 overflow-hidden flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={doc.signed_url}
                alt={doc.doc_type}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-3 flex items-center justify-between text-xs">
              <span className="font-medium text-ink capitalize flex items-center gap-1.5">
                <FileImage className="w-3.5 h-3.5 text-accent-text" />
                {doc.doc_type.replace('_', ' ')}
              </span>
              <span className="font-mono text-ink-muted">
                {doc.visit_date || '—'}
              </span>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[90vh] bg-surface text-ink rounded-2xl border border-hairline overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-hairline flex items-center justify-between text-sm">
              <span className="font-medium capitalize">
                {selected.doc_type.replace('_', ' ')}
                {selected.clinic_name ? ` · ${selected.clinic_name}` : ''}
              </span>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 rounded-lg hover:bg-raised"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-auto p-4 bg-[#0d1211] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selected.signed_url}
                alt={selected.doc_type}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
