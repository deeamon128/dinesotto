interface Props {
  title: string;
  intro?: string;
}

// Page heading for Explore and the area pages. Same look on both.
export default function ExploreHeader({ title, intro }: Props) {
  return (
    <div className="bg-ivory border-b border-warm-border px-8 py-8">
      <div className="max-w-5xl mx-auto">
        <p className="font-sans text-[0.65rem] tracking-[0.2em] uppercase text-amber mb-2">
          London
        </p>
        <h1 className="font-display text-4xl font-light italic text-green-700">
          {title}
        </h1>
        {intro && (
          <p className="font-sans text-sm font-light text-muted mt-4 max-w-2xl leading-relaxed">
            {intro}
          </p>
        )}
      </div>
    </div>
  );
}
