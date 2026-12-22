export function SourceLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a className="src-link" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}
