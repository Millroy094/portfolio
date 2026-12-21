"use client";

import dynamic from "next/dynamic";
import * as React from "react";
import { Control, Controller, FieldErrors } from "react-hook-form";

import { ProfileSchemaType } from "@/app/admin/AdminForm/schema";
import { FormSection } from "@/components/FormSection";

// Quill touches `document` when imported, so it can only load in the browser.
const RichTextEditor = dynamic(() => import("@/components/controls/RichTextEditor"), {
  ssr: false,
});

export interface AboutMeSectionProps {
  control: Control<ProfileSchemaType>;
  errors: FieldErrors<ProfileSchemaType>;
  disabled: boolean;
}

export default function AboutMeSection({ control, disabled }: AboutMeSectionProps) {
  return (
    <FormSection
      title="About Me"
      description="Tell visitors a bit about who you are."
      visKey="aboutMe"
      showVisibilityToggle
      showAddButton={false}
      count={1}
      disabled={disabled}
    >
      <Controller
        name="aboutMe"
        control={control}
        render={({ field, fieldState }) => (
          <>
            <RichTextEditor
              placeholder="Please write a bit about yourself"
              value={field.value}
              onChange={field.onChange}
              disabled={disabled}
            />
            {fieldState.error?.message && (
              <p className="mt-1 pl-1 text-sm text-red-400">{fieldState.error.message}</p>
            )}
          </>
        )}
      />
    </FormSection>
  );
}
