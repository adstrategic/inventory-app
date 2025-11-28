import { useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { ZodType } from "zod";
import type { CreateDispatchOrderData } from "../../schemas/dispatch-order-schema";

export interface FormStep {
  id: string;
  title: string;
  validationSchema: ZodType<unknown> | null; // null para pasos sin validación estricta
  position: number;
  fields: (keyof CreateDispatchOrderData)[]; // Campos que pertenecen a este paso
}

interface UseMultiStepFormProps {
  form: UseFormReturn<CreateDispatchOrderData>;
  steps: FormStep[];
  initialStep?: number;
}

/**
 * Reusable hook for managing multi-step forms with React Hook Form
 * Handles step navigation, validation, and state management
 */
export function useMultiStepForm({
  form,
  steps,
  initialStep = 0,
}: UseMultiStepFormProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(initialStep);

  const currentStep = steps[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === steps.length - 1;

  /**
   * Validates the current step and advances to the next step if valid
   * @param onStepValidated - Optional callback when step is validated (before advancing)
   * @returns Promise<boolean> - true if advanced, false if validation failed
   */
  const nextStep = async (
    onStepValidated?: () => Promise<void> | void
  ): Promise<boolean> => {
    if (!currentStep) return false;

    // Validate only fields of the current step
    const isValid = await form.trigger(currentStep.fields);

    if (!isValid) {
      // react-hook-form will automatically show errors
      return false;
    }

    // Execute callback if provided (e.g., create header)
    if (onStepValidated) {
      try {
        await onStepValidated();
      } catch (error) {
        // If callback fails, don't advance
        return false;
      }
    }

    // Advance to next step
    if (!isLastStep) {
      setCurrentStepIndex(currentStepIndex + 1);
    }

    return true;
  };

  /**
   * Goes back to the previous step without validation
   */
  const previousStep = () => {
    if (!isFirstStep) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  /**
   * Jumps to a specific step by position (1-indexed)
   * @param position - Step position (1-indexed)
   */
  const goToStep = (position: number) => {
    const stepIndex = position - 1;
    if (stepIndex >= 0 && stepIndex < steps.length) {
      setCurrentStepIndex(stepIndex);
    }
  };

  /**
   * Checks if the current step can proceed (validation check)
   * @returns Promise<boolean>
   */
  const canProceed = async (): Promise<boolean> => {
    if (!currentStep) return false;
    return await form.trigger(currentStep.fields);
  };

  return {
    currentStepIndex,
    currentStep,
    isFirstStep,
    isLastStep,
    nextStep,
    previousStep,
    goToStep,
    canProceed,
  };
}
