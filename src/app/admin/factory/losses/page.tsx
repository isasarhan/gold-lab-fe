import React from "react";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import Title from "@/components/common/title";
import { canRead, canWrite } from "@/lib/permissions";
import LossesModule from "@/modules/admin/factory/losses";
import { lossReportOptions } from "@/queries/factory";
import { lossFilters, PageSearchParams } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";

const LossesPage = async ({ searchParams }: { searchParams: Promise<PageSearchParams> }) => {
  const [params, session, t] = await Promise.all([searchParams, auth(), getTranslations("factory.losses")]);
  const role = session?.user?.role;

  return (
    <>
      <Title text={t("title")} />
      <Prefetch queries={(http) => (canRead(role, "factory") ? [lossReportOptions(lossFilters(params), http)] : [])}>
        <LossesModule canModify={canWrite(role, "factory")} />
      </Prefetch>
    </>
  );
};

export default LossesPage;
