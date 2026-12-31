import React from "react";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import Title from "@/components/common/title";
import { canWrite } from "@/lib/permissions";
import HandoverModule from "@/modules/admin/factory/handover";
import { factoryLinesOptions, factorySectionsOptions, factorySettingsOptions } from "@/queries/factory";
import Prefetch from "@/queries/prefetch";

const HandoverPage = async () => {
  const [session, t] = await Promise.all([auth(), getTranslations("factory.handover")]);
  if (!canWrite(session?.user?.role, "factory")) redirect("/admin/factory/movements");

  return (
    <>
      <Title text={t("title")} />
      {/* Not the balances: they must be the ones of this moment. */}
      <Prefetch queries={(http) => [factoryLinesOptions(http), factorySectionsOptions(http), factorySettingsOptions(http)]}>
        <HandoverModule />
      </Prefetch>
    </>
  );
};

export default HandoverPage;
