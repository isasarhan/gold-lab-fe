"use client";
import { Card, CardDescription, CardHeader } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { useAddSupplier } from "@/queries/suppliers";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useErrorMessage } from "@/lib/errors/use-error-message";
import { useTranslations } from "next-intl";
import SupplierForm from "@/components/form/SupplierForm";
import {
  createSupplierSchema,
  SupplierValues,
} from "@/components/form/SupplierForm/validation";
import { logger } from "@/lib/logging";

const AddSupplierModule = () => {
  const getErrorMessage = useErrorMessage();
  const tErrors = useTranslations("errors");
  const { mutateAsync: addSupplier, isPending } = useAddSupplier();
  const supplierForm = useForm({
    mode: "onBlur",
    resolver: zodResolver(createSupplierSchema()),
  });

  const handleError = (e: any) => {
    logger.debug("Form validation failed", { fields: Object.keys(e ?? {}) });
    toast.error(tErrors("form.fixFields"));
  };

  const handleSubmit = async (data: SupplierValues) => {
    try {
      await addSupplier(data);
      supplierForm.reset();
      toast.success("Supplier added successfully!");
    } catch (e: any) {
      toast.error(getErrorMessage(e));
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardDescription>
          Fill in the details to create a new supplier
        </CardDescription>
      </CardHeader>
      <SupplierForm
        form={supplierForm}
        onSubmit={handleSubmit}
        onError={handleError}
        isLoading={isPending}
      />
    </Card>
  );
};

export default AddSupplierModule;
