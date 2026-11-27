/** Bare root layout for the entry page that redirects to a locale. */
export default function EntryLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
