"use client";
import React, { FC } from "react";
import { useQuery } from "@tanstack/react-query";
import { Control, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { useFactoryName } from "@/lib/factory-names";
import { factorySectionsOptions } from "@/queries/factory";
import { EmployeeValues } from "./validation";

/** The factory sections a person works in: one button per section, on or off. */
const SectionsField: FC<{ control: Control<EmployeeValues> }> = ({ control }) => {
  const { data = [], isError } = useQuery(factorySectionsOptions());
  const name = useFactoryName();
  const sections = data.filter(({ kind }) => kind === "production");

  return (
    <Controller
      control={control}
      name="sections"
      render={({ field }) => (
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Factory sections</legend>
          <p className="text-xs text-muted-foreground">
            {isError ? "The sections couldn't be loaded." : "Where this person can receive gold. Leave empty for office staff."}
          </p>
          <div className="flex flex-wrap gap-2">
            {sections.map(({ code }) => {
              const on = field.value.includes(code);
              return (
                <Button
                  key={code}
                  type="button"
                  size="sm"
                  variant={on ? "default" : "outline"}
                  aria-pressed={on}
                  onClick={() => field.onChange(on ? field.value.filter((item) => item !== code) : [...field.value, code])}
                >
                  {name("sections", code)}
                </Button>
              );
            })}
          </div>
        </fieldset>
      )}
    />
  );
};

export default SectionsField;
