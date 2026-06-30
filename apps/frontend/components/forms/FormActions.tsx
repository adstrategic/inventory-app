import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface FormActionsProps {
  isSubmitting: boolean;
  submitLabel: string;
  onCancel?: () => void;
  cancelLabel?: string;
  onReset?: () => void;
  isDirty?: boolean;
  showDirtyIndicator?: boolean;
  dirtyIndicatorText?: string;
  submitDisabled?: boolean;
  submittingLabel?: string;
}

/**
 * Generic form action buttons component.
 * Single Responsibility: Form actions UI presentation
 */
export function FormActions({
  isSubmitting,
  submitLabel,
  onCancel,
  cancelLabel = "Cancel",
  onReset,
  isDirty,
  showDirtyIndicator = false,
  dirtyIndicatorText = "* You have unsaved changes",
  submitDisabled = false,
  submittingLabel,
}: FormActionsProps) {
  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else if (onReset) {
      onReset();
    }
  };

  const cancelButtonLabel = onCancel
    ? cancelLabel
    : onReset
    ? "Reset"
    : cancelLabel;

  const showSubmittingState = isSubmitting || submitDisabled;

  return (
    <>
      <div className="flex justify-end gap-3 pt-4">
        {showDirtyIndicator && isDirty && (
          <div className="text-xs text-muted-foreground text-center flex-1 bg-white rounded-md p-2">
            {dirtyIndicatorText}
          </div>
        )}
        <Button
          type="button"
          variant="outline"
          onClick={handleCancel}
          disabled={isSubmitting}
        >
          {cancelButtonLabel}
        </Button>
        <Button
          type="submit"
          disabled={showSubmittingState}
          className="min-w-[120px]"
        >
          {showSubmittingState && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          {showSubmittingState && submittingLabel
            ? submittingLabel
            : submitLabel}
        </Button>
      </div>
    </>
  );
}
