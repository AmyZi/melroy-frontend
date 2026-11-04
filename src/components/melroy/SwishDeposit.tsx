type Props = {
  serviceTitle: string;
  deposit: number;   // SEK, already calculated
  whenLabel: string; // "Friday, 6 November"
  timeLabel: string; // "10:00"
  reference: string; // short booking ref, e.g. "A12F"
};

export default function SwishDeposit({ serviceTitle, deposit, whenLabel, timeLabel, reference }: Props) {
  const depositText = deposit.toFixed(2);
  const message = `Deposit ${serviceTitle} #${reference}`.slice(0, 50);

  const qrSrc = `/api/swish/qr?amount=${deposit}&message=${encodeURIComponent(message)}`;

  const payload = {
    version: 1,
    payee: { value: process.env.NEXT_PUBLIC_SWISH_NUMBER, editable: false },
    amount: { value: deposit, editable: false },
    message: { value: message, editable: false },
  };
  const swishLink = `swish://payment?data=${encodeURIComponent(JSON.stringify(payload))}`;

  return (
    <section className="mb-swish" aria-labelledby="mb-swish-title">
      <h2 id="mb-swish-title" className="mb-swish__title">Deposit — {serviceTitle}</h2>
      <p className="mb-swish__amount">SEK {depositText}</p>
      <p className="mb-swish__text">
        20% deposit for {serviceTitle} on {whenLabel} at {timeLabel}. Remaining balance paid at salon.
      </p>
      <a href={swishLink} className="mb-btn mb-btn--gold mb-swish__app">Pay with Swish app</a>
      <img src={qrSrc} alt={`Swish QR code for SEK ${depositText}`} width={300} height={300} className="mb-swish__qr" />
      <p className="mb-swish__hint mb-swish__hint--app">Tap the button to open Swish with the amount and message filled in.</p>
      <p className="mb-swish__hint mb-swish__hint--qr">Open Swish on your phone, scan the code, and pay.</p>
    </section>
  );
}