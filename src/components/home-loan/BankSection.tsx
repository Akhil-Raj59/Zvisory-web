import type { HomeLoanBank } from "./homeLoanData";

interface BankSectionProps {
  banks: HomeLoanBank[];
}

export function BankSection({ banks }: BankSectionProps) {
  return (
    <section className="hl-bank">
      <h2 className="hl-h2 hl-bank-title">Bank</h2>
      <div className="hl-bank-row">
        {banks.map((bank) => (
          <div className="hl-bank-tile" key={bank.id}>
            {bank.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="hl-bank-logo"
                src={bank.logoUrl}
                alt={bank.name}
                loading="lazy"
              />
            ) : (
              <span>{bank.name}</span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
