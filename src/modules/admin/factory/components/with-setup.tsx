"use client";
import { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import QueryContent from "@/components/common/query-content";
import { factoryLinesOptions, factorySectionsOptions, factorySettingsOptions } from "@/queries/factory";
import { IFactoryLine, IFactorySection, IFactorySettings } from "@/types/factory";

export interface FactorySetup {
  lines: IFactoryLine[];
  sections: IFactorySection[];
  settings: IFactorySettings;
}

export interface WithSetupProps {
  skeleton: ReactNode;
  children: (setup: FactorySetup) => ReactNode;
}

/** Shows a form once the lines, sections and settings it needs are loaded. */
const WithSetup = ({ skeleton, children }: WithSetupProps) => {
  const lines = useQuery(factoryLinesOptions());
  const sections = useQuery(factorySectionsOptions());
  const settings = useQuery(factorySettingsOptions());

  return (
    <QueryContent query={lines} skeleton={skeleton}>
      {(lines) => (
        <QueryContent query={sections} skeleton={skeleton}>
          {(sections) => (
            <QueryContent query={settings} skeleton={skeleton}>
              {(settings) => children({ lines, sections, settings })}
            </QueryContent>
          )}
        </QueryContent>
      )}
    </QueryContent>
  );
};

export default WithSetup;
