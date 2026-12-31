import React from "react";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import Title from "@/components/common/title";
import { canRead, canWrite } from "@/lib/permissions";
import MeltingModule from "@/modules/admin/factory/melting";
import { meltsOptions } from "@/queries/factory";
import { factoryRecordFilters, PageSearchParams } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";

const MeltingPage = async ({ searchParams }: { searchParams: Promise<PageSearchParams> }) => {
  const [params, session, t] = await Promise.all([searchParams, auth(), getTranslations("factory.melting")]);
  const role = session?.user?.role;

  return (
    <>
      <Title text={t("title")} />
      <Prefetch queries={(http) => (canRead(role, "factory") ? [meltsOptions(factoryRecordFilters(params), http)] : [])}>
        <MeltingModule canModify={canWrite(role, "factory")} />
      </Prefetch>
    </>
  );
};

export default MeltingPage;
