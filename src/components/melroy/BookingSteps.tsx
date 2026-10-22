export type Step = string | { text: string; href: string };

export default function BookingSteps({ steps }: { steps: Step[] }) {
  return (
    <ol className="mb-steps">
      {steps.map((step, index) => (
        <li key={index}>
          {typeof step === "string" ? (
            step
          ) : (
            <a href={step.href} target="_blank" rel="noopener noreferrer" className="mb-link">
              {step.text}
            </a>
          )}
        </li>
      ))}
    </ol>
  );
}
