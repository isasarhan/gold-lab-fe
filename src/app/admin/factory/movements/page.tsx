import React from "react";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import Title from "@/components/common/title";
import { canRead, canWrite } from "@/lib/permissions";
import MovementsModule from "@/modules/admin/factory/movements";
import { goldMovementsOptions } from "@/queries/factory";
import { goldMovementFilters, PageSearchParams } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";

const MovementsPage = async ({ searchParams }: { searchParams: Promise<PageSearchParams> }) => {
  const [params, session, t] = await Promise.all([searchParams, auth(), getTranslations("factory.movements")]);
  const role = session?.user?.role;

  return (
    <>
      <Title text={t("title")} />
      <Prefetch queries={(http) => (canRead(role, "factory") ? [goldMovementsOptions(goldMovementFilters(params), http)] : [])}>
        <MovementsModule canModify={canWrite(role, "factory")} />
      </Prefetch>
    </>
  );
};

export default MovementsPage;
