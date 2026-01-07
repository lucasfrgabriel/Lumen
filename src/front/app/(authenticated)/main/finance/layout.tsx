import { FinanceHeader } from "./_components/finance-header";

export default function FinancePageLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div className="h-full w-full flex flex-1 max-h-[calc(100dvh_-_69px)] items-stretch">
        <section className="flex-1 bg-white max-h-[calc(100dvh_-_69px)] h-full overflow-y-auto flex flex-col">
          <FinanceHeader />
          <div className="flex-1">
            {children}
          </div>
        </section>
      </div>
    </>
  );
}
