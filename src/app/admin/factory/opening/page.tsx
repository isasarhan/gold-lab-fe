import React from "react";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import Title from "@/components/common/title";
import { Card } from "@/components/ui/card";
import { isAdmin } from "@/lib/permissions";
import OpeningModule from "@/modules/admin/factory/opening";

const OpeningPage = async () => {
  const [session, t] = await Promise.all([auth(), getTranslations("factory.opening")]);

  return (
    <>
      <Title text={t("title")} />
      {isAdmin(session?.user?.role) ? <OpeningModule /> : <Card className="p-5 text-sm">{t("adminOnly")}</Card>}
    </>
  );
};

export default OpeningPage;
