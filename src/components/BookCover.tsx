import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { Book } from '../data/books';

interface BookCoverProps {
  book: Book;
  className?: string;
}

export function BookCover({ book, className = '' }: BookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (book.coverImage && !imgFailed) {
    return (
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden bg-surface flex items-center justify-center ${className}`}
      >
        <img
          src={book.coverImage}
          alt={`ปกหนังสือ ${book.title}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain bg-canvas transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden flex flex-col justify-between p-6 select-none bg-lavender-soft text-ink ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-[10px] tracking-[0.14em] opacity-75">
          COMMARTS CU
        </span>
        <BookOpen className="h-4 w-4 opacity-50 shrink-0" aria-hidden="true" />
      </div>

      <div className="my-auto pt-4">
        <p className="font-display text-lg font-semibold leading-snug tracking-tight">
          {book.title}
        </p>
        <p className="mt-2 text-xs leading-relaxed opacity-75">
          {book.englishTitle}
        </p>
      </div>

      <div className="flex items-end justify-between gap-2 text-[11px] opacity-80">
        <span className="truncate">{book.author}</span>
        <span className="font-mono shrink-0">{book.year}</span>
      </div>
    </div>
  );
}
