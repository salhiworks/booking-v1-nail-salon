import { Check } from 'lucide-react';

interface BookingStepperProps {
  step: number; // 1..4 (4 = success)
}

const labels = ['Service', 'Date & Time', 'Your details', 'Confirmation'];

export default function BookingStepper({ step }: BookingStepperProps) {
  return (
    <ol className="mx-auto flex w-full max-w-2xl items-center justify-between gap-2">
      {labels.map((label, i) => {
        const idx = i + 1;
        const isActive = step === idx;
        const isComplete = step > idx;
        return (
          <li key={label} className="flex flex-1 items-center gap-3">
            <div className="relative flex flex-1 items-center gap-3">
              <div
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border text-sm font-medium transition-all duration-500 ${
                  isComplete
                    ? 'border-mauve-500 bg-mauve-500 text-ivory-50'
                    : isActive
                    ? 'border-espresso-800 bg-espresso-800 text-ivory-50 shadow-elegant'
                    : 'border-mauve-200 bg-white text-espresso-500'
                }`}
              >
                {isComplete ? <Check className="h-4 w-4" /> : idx}
              </div>
              <div className="hidden flex-col sm:flex">
                <div className="text-[10px] uppercase tracking-[0.18em] text-mauve-500">
                  Step {idx}
                </div>
                <div
                  className={`text-sm font-medium ${
                    isActive || isComplete ? 'text-espresso-900' : 'text-espresso-500'
                  }`}
                >
                  {label}
                </div>
              </div>
              {idx < labels.length && (
                <div className="hidden h-px flex-1 bg-gradient-to-r from-mauve-200 via-mauve-200 to-transparent md:block" />
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
