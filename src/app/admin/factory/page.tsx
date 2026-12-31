import React from "react";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import Title from "@/components/common/title";
import { canRead, canWrite } from "@/lib/permissions";
import FactoryOverviewModule from "@/modules/admin/factory/overview";
import { factoryLinesOptions, factorySectionsOptions, goldBalancesOptions } from "@/queries/factory";
import { PageSearchParams } from "@/queries/filters";
import Prefetch from "@/queries/prefetch";

const FactoryPage = async ({ searchParams }: { searchParams: Promise<PageSearchParams> }) => {
  const [{ line }, session, t] = await Promise.all([searchParams, auth(), getTranslations("factory.overview")]);
  const role = session?.user?.role;
  const canAdd = canWrite(role, "factory");

  return (
    <>
      <Title
        text={t("title")}
        buttonText={canAdd ? t("newHandover") : undefined}
        url={canAdd ? "/admin/factory/handover" : undefined}
      />
      <Prefetch
        queries={(http) =>
          canRead(role, "factory")
            ? [
                factoryLinesOptions(http),
                factorySectionsOptions(http),
                goldBalancesOptions((Array.isArray(line) ? line[0] : line) || undefined, http),
              ]
            : []
        }
      >
        <FactoryOverviewModule canModify={canAdd} />
      </Prefetch>
    </>
  );
};

export default FactoryPage;
