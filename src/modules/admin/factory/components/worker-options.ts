import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { sectionWorkersOptions } from "@/queries/factory";
import { IFactorySection } from "@/types/factory";

/** The dropdowns can't hold an empty value: the section holds the gold, not a worker. */
export const SECTION_ITSELF = "section";

export interface WorkerOption {
  value: string;
  label: string;
}

/** Who can receive gold in a section. Empty when the section has no workers at all, like the vault. */
export const useReceivers = (section?: IFactorySection) => {
  const t = useTranslations("factory.form");
  const hasWorkers = section?.kind === "production";
  const { data, isPending } = useQuery({ ...sectionWorkersOptions(section?.code ?? ""), enabled: hasWorkers });
  const workers: WorkerOption[] = (data?.data ?? []).map(({ _id, name }) => ({ value: _id!, label: name }));
  const options = section?.needsWorker ? workers : [{ value: SECTION_ITSELF, label: t("sectionItself") }, ...workers];

  return { options: hasWorkers ? options : [], isPending: hasWorkers && isPending };
};

/** For the API: nothing when the section itself holds the gold. */
export const toHolder = (section: string, worker: string) => ({
  section,
  ...(worker && worker !== SECTION_ITSELF && { employee: worker }),
});
