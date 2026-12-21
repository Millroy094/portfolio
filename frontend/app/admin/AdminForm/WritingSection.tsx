"use client";

import { Control, Controller, FieldErrors } from "react-hook-form";

import { ProfileSchemaType } from "@/app/admin/AdminForm/schema";
import { FormSection } from "@/components/FormSection";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export interface WritingSectionProps {
  control: Control<ProfileSchemaType>;
  errors: FieldErrors<ProfileSchemaType>;
  disabled: boolean;
}

export default function WritingSection({ control, errors, disabled }: WritingSectionProps) {
  return (
    <FormSection
      title="Writing"
      description="Your latest Medium posts are shown automatically, using the Medium link in your profile."
      visKey="posts"
      showVisibilityToggle
      count={1}
      disabled={disabled}
    >
      <div className="max-w-xs">
        <Controller
          control={control}
          name="mediumPostCount"
          render={({ field }) => (
            <Field label="Number of posts to show" error={errors.mediumPostCount?.message} required>
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                max={10}
                step={1}
                value={field.value ?? ""}
                onChange={(e) =>
                  field.onChange(e.target.value === "" ? undefined : Number(e.target.value))
                }
                readOnly={disabled}
              />
            </Field>
          )}
        />
      </div>
    </FormSection>
  );
}
