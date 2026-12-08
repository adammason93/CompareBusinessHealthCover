import { useState, useEffect, useRef, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  Edit2, Save, AlertCircle, CheckCircle2, Phone, Mail, Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SITE, telHref } from "@/app/config/site";
import { QUOTE_FORM_STEP_NAMES, trackFormEvent } from "@/app/config/analytics";

export interface FormData {
  compareType: string;
  currentCover: string;
  peopleCount: string;
  title?: string;
  firstName?: string;
  lastName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  postcode?: string;
  preferredContactDate?: string;
  preferredContactTime?: string;
  preferredContactMethod?: string;
  consentToContact?: boolean;
}

interface QuoteFormProps {
  onSubmit: (data: FormData) => void | Promise<void>;
  onBack: () => void;
  isSubmitting?: boolean;
  submitError?: string | null;
  /** Tighter layout when the form sits on a landing page rather than in the modal. */
  variant?: "modal" | "embedded";
  onNavigate?: (page: string) => void;
  /** Prefill the company name (personalised outreach pages). */
  initialCompanyName?: string;
}

function readFormDraft(): Partial<FormData> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem("businessHealthFormDraft");
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

const steps = [
  { number: 1, label: "Your business" },
  { number: 2, label: "Your details" },
  { number: 3, label: "Review" },
];

const isWholeNumber = (value?: string) => !!value && /^\d+$/.test(value);

export function QuoteForm({
  onSubmit,
  onBack,
  isSubmitting = false,
  submitError = null,
  variant = "modal",
  onNavigate,
  initialCompanyName,
}: QuoteFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [savedDraft, setSavedDraft] = useState(false);
  // Analytics: report form_start once, and each step once, per visit to the form.
  const startedRef = useRef(false);
  const reportedStepsRef = useRef<Set<number>>(new Set());

  const { watch, setValue } = useForm<FormData>({
    mode: "onChange",
    defaultValues: {
      ...readFormDraft(),
      ...(initialCompanyName ? { companyName: initialCompanyName } : {}),
      compareType: "sme-health",
    },
  });

  const watchedFields = watch();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (typeof window !== "undefined" && currentStep > 1) {
        localStorage.setItem("businessHealthFormDraft", JSON.stringify(watchedFields));
        setSavedDraft(true);
        setTimeout(() => setSavedDraft(false), 2000);
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, [watchedFields, currentStep]);

  const progress = ((currentStep - 1) / (steps.length - 1)) * 100;
  const peopleCountValue = isWholeNumber(watchedFields.peopleCount) ? watchedFields.peopleCount : "";

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return !!(
          watchedFields.currentCover &&
          isWholeNumber(watchedFields.peopleCount) &&
          Number(watchedFields.peopleCount) >= 2 &&
          watchedFields.companyName?.trim()
        );
      case 2:
        return !!(
          watchedFields.firstName?.trim() &&
          watchedFields.email?.trim() &&
          watchedFields.phone?.trim()
        );
      case 3:
        return !!watchedFields.consentToContact;
      default:
        return false;
    }
  };

  const goToStep = (step: number) => {
    if (step <= currentStep || completedSteps.includes(step - 1)) {
      setCurrentStep(step);
    }
  };

  const reportFormStart = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    trackFormEvent("form_start", { step: 1, stepName: QUOTE_FORM_STEP_NAMES[0], variant });
  };

  const nextStep = () => {
    if (!isStepValid()) return;
    if (!completedSteps.includes(currentStep)) {
      setCompletedSteps([...completedSteps, currentStep]);
    }
    const next = Math.min(currentStep + 1, steps.length);
    if (next > currentStep && !reportedStepsRef.current.has(next)) {
      reportedStepsRef.current.add(next);
      trackFormEvent(`form_step_${next}`, { step: next, stepName: QUOTE_FORM_STEP_NAMES[next - 1], variant });
    }
    setCurrentStep(next);
  };

  const prevStep = () => {
    if (currentStep === 1) {
      onBack();
    } else {
      setCurrentStep((prev) => Math.max(prev - 1, 1));
    }
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (currentStep < steps.length) {
      nextStep();
      return;
    }
    if (!isStepValid() || isSubmitting) return;
    if (typeof window !== "undefined") {
      localStorage.setItem("businessHealthFormDraft", JSON.stringify(watchedFields));
    }
    void onSubmit({
      ...watchedFields,
      compareType: "sme-health",
      // No longer asked. Drop any value an older saved draft may still hold.
      title: undefined,
      preferredContactDate: undefined,
      preferredContactTime: undefined,
    });
  };

  const OptionButton = ({
    label,
    value,
    currentValue,
    onClick,
  }: {
    label: string;
    value: string;
    currentValue: string;
    onClick: () => void;
  }) => (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={currentValue === value}
      className={`w-full text-center py-2.5 px-3 rounded-xl transition-all shadow-sm text-sm sm:text-base font-semibold ${
        currentValue === value
          ? "bg-gradient-to-r from-brand-teal-muted to-brand-surface border-2 border-brand-teal text-brand-teal-hover shadow-md"
          : "bg-white border-2 border-gray-200 text-gray-900 hover:border-brand-teal/40 hover:shadow-md"
      }`}
    >
      {label}
    </button>
  );

  const isEmbedded = variant === "embedded";
  const fieldClass = "h-12 border-2 border-gray-200 focus:border-brand-teal rounded-xl";

  return (
    <div className={isEmbedded ? "bg-white py-1 px-1" : "bg-gradient-to-br from-gray-50 via-brand-surface to-brand-teal-muted py-2 sm:py-4 px-3 sm:px-6 pt-10 sm:pt-4"}>
      <div className={isEmbedded ? "w-full" : "max-w-[95%] mx-auto"}>
        <div className={`bg-white ${isEmbedded ? "rounded-lg border border-gray-200 px-3 py-2 mb-2" : "rounded-xl shadow-lg p-3 sm:p-4 mb-2 sm:mb-3"}`}>
          <div className="flex justify-between items-center mb-1.5 gap-3">
            <span className="text-xs sm:text-sm font-semibold text-gray-700">
              Step {currentStep} of {steps.length}: {steps[currentStep - 1].label}
            </span>
            {!isEmbedded ? (
              <a
                href={telHref()}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-brand-navy hover:text-brand-teal shrink-0"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden />
                Call {SITE.phoneDisplay}
              </a>
            ) : null}
          </div>
          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={currentStep}>
            <div
              className="h-full bg-brand-teal rounded-full transition-all duration-300"
              style={{ width: `${Math.max(progress, 8)}%` }}
            />
          </div>
        </div>

        <AnimatePresence>
          {savedDraft ? (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 text-sm text-green-700 bg-green-50 px-3 py-2 rounded-lg mb-3"
            >
              <Save className="w-4 h-4" />
              <span>Progress saved automatically</span>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <form
          onSubmit={handleFormSubmit}
          onFocusCapture={reportFormStart}
          onClickCapture={reportFormStart}
        >
          <div className={isEmbedded ? "space-y-3" : "bg-white rounded-2xl shadow-lg p-4 sm:p-6 md:p-8 space-y-4"}>
            {currentStep === 1 && (
              <div className="space-y-3">
                <div>
                  <h2 className={isEmbedded ? "sr-only" : "text-lg sm:text-2xl font-bold text-gray-900"}>Tell us about your business</h2>
                  {!isEmbedded ? (
                    <p className="text-sm text-gray-600 mt-1">Four quick questions. Group schemes typically start at two employees.</p>
                  ) : null}
                </div>
                <div>
                  <Input
                    id={`people-count-${variant}`}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    aria-label="Number of employees to cover (2 or more)"
                    placeholder="Employees to cover (2 or more) *"
                    value={peopleCountValue}
                    onChange={(e) => setValue("peopleCount", e.target.value.replace(/[^\d]/g, "").slice(0, 3))}
                    className={fieldClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    type="text"
                    aria-label="Company name"
                    placeholder="Company *"
                    value={watchedFields.companyName || ""}
                    onChange={(e) => setValue("companyName", e.target.value)}
                    className={fieldClass}
                    autoComplete="organization"
                  />
                  <Input
                    type="text"
                    aria-label="Postcode"
                    placeholder="Postcode"
                    value={watchedFields.postcode || ""}
                    onChange={(e) => setValue("postcode", e.target.value)}
                    className={fieldClass}
                    autoComplete="postal-code"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Do you have cover in place now? *</p>
                  <div className="grid grid-cols-2 gap-3">
                    <OptionButton
                      label="Yes"
                      value="yes"
                      currentValue={watchedFields.currentCover || ""}
                      onClick={() => setValue("currentCover", "yes")}
                    />
                    <OptionButton
                      label="No, new cover"
                      value="no"
                      currentValue={watchedFields.currentCover || ""}
                      onClick={() => setValue("currentCover", "no")}
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-3">
                <div>
                  <h2 className="text-lg sm:text-2xl font-bold text-gray-900">Your details</h2>
                  <p className="text-sm text-gray-600 mt-1">We&rsquo;ll pass these to an FCA-regulated broker partner so they can contact you with quotes.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    type="text"
                    aria-label="First name"
                    placeholder="First name *"
                    value={watchedFields.firstName || ""}
                    onChange={(e) => setValue("firstName", e.target.value)}
                    className={fieldClass}
                    autoComplete="given-name"
                  />
                  <Input
                    type="text"
                    aria-label="Last name"
                    placeholder="Last name"
                    value={watchedFields.lastName || ""}
                    onChange={(e) => setValue("lastName", e.target.value)}
                    className={fieldClass}
                    autoComplete="family-name"
                  />
                </div>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="email"
                    aria-label="Email address"
                    placeholder="Email address *"
                    value={watchedFields.email || ""}
                    onChange={(e) => setValue("email", e.target.value)}
                    className={`${fieldClass} pl-10`}
                    autoComplete="email"
                  />
                </div>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    type="tel"
                    aria-label="Phone number"
                    placeholder="Phone number *"
                    value={watchedFields.phone || ""}
                    onChange={(e) => setValue("phone", e.target.value)}
                    className={`${fieldClass} pl-10`}
                    autoComplete="tel"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Best way to reach you (optional)</p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: "phone", label: "Phone" },
                      { value: "email", label: "Email" },
                      { value: "either", label: "Either" },
                    ].map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={watchedFields.preferredContactMethod === option.value}
                        onClick={() => setValue("preferredContactMethod", option.value)}
                        className={`px-3 py-2 rounded-xl text-sm font-medium border-2 ${
                          watchedFields.preferredContactMethod === option.value
                            ? "border-brand-teal bg-brand-teal-muted text-brand-navy"
                            : "border-gray-200 text-gray-700 hover:border-brand-teal/40"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentStep === 3 && (

              <div className="space-y-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">Review your enquiry</h2>
                  <p className="text-sm text-gray-600">Check the details, then send your enquiry. There is no obligation to buy.</p>
                </div>
                <div className="rounded-xl border border-gray-200 divide-y text-sm">
                  {[
                    ["Company", watchedFields.companyName],
                    ["Name", [watchedFields.firstName, watchedFields.lastName].filter(Boolean).join(" ")],
                    ["Email", watchedFields.email],
                    ["Phone", watchedFields.phone],
                    ["Postcode", watchedFields.postcode],
                    ["People to cover", watchedFields.peopleCount],
                    ["Existing cover", watchedFields.currentCover === "yes" ? "Yes" : watchedFields.currentCover === "no" ? "No" : ""],
                    ["Best way to reach you", watchedFields.preferredContactMethod],
                  ]
                    .filter(([, value]) => value)
                    .map(([label, value]) => (
                      <div key={String(label)} className="flex justify-between gap-3 px-4 py-2">
                        <span className="text-gray-600">{label}</span>
                        <span className="font-medium text-gray-900 text-right">{value}</span>
                      </div>
                    ))}
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="inline-flex items-center gap-2 text-sm text-brand-navy font-medium hover:underline"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit business details
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="inline-flex items-center gap-2 text-sm text-brand-navy font-medium hover:underline"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit your details
                  </button>
                </div>
                <label className="flex items-start gap-3 cursor-pointer bg-white border-2 border-gray-200 rounded-xl p-4">
                  <input
                    type="checkbox"
                    checked={!!watchedFields.consentToContact}
                    onChange={(e) => setValue("consentToContact", e.target.checked)}
                    className="mt-1 w-5 h-5 text-brand-teal border-gray-300 rounded focus:ring-2 focus:ring-brand-teal"
                  />
                  <span className="text-sm text-gray-700 leading-relaxed">
                    I agree to be contacted by Compare Business Healthcover and its FCA-regulated broker partners about this enquiry. See our{" "}
                    {onNavigate ? (
                      <button
                        type="button"
                        className="text-brand-navy font-medium underline"
                        onClick={() => onNavigate("privacy-policy")}
                      >
                        privacy policy
                      </button>
                    ) : (
                      <a href="/privacy-policy/" className="text-brand-navy font-medium underline">
                        privacy policy
                      </a>
                    )}
                    .
                  </span>
                </label>
              </div>
            )}

            {currentStep === steps.length && submitError ? (
              <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{submitError}</p>
              </div>
            ) : null}

            <div className="flex justify-between gap-3 pt-2">
              {!(isEmbedded && currentStep === 1) ? (
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                disabled={isSubmitting}
                className="px-5 py-3 rounded-xl"
              >
                Back
              </Button>
              ) : <span />}
              <Button
                type="submit"
                disabled={!isStepValid() || isSubmitting}
                className="px-8 py-3 bg-brand-teal hover:bg-brand-teal-hover text-white rounded-xl shadow-lg disabled:opacity-50"
              >
                {currentStep === steps.length ? (
                  isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    "Submit enquiry"
                  )
                ) : (
                  <>
                    Continue
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
