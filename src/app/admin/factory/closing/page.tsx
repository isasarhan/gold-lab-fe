import React from "react";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import Title from "@/components/common/title";
import { canRead, canWrite } from "@/lib/permissions";
import ClosingModule from "@/modules/admin/factory/closing";
import { closingsOptions } from "@/queries/factory";
import { factoryRecordFilters, PageSearchParams } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";

const ClosingPage = async ({ searchParams }: { searchParams: Promise<PageSearchParams> }) => {
  const [params, session, t] = await Promise.all([searchParams, auth(), getTranslations("factory.closing")]);
  const role = session?.user?.role;

  return (
    <>
      <Title text={t("title")} />
      <Prefetch queries={(http) => (canRead(role, "factory") ? [closingsOptions(factoryRecordFilters(params), http)] : [])}>
        <ClosingModule canModify={canWrite(role, "factory")} />
      </Prefetch>
    </>
  );
};

export default ClosingPage;
