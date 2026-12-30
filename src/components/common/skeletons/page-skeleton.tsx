import { FC, ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

/** For loading.tsx files: the page title's space, then the area's own skeleton. */
const PageSkeleton: FC<{ children: ReactNode }> = ({ children }) => (
  <>
    <div aria-hidden="true" className="mb-3 flex items-center p-3">
      <Skeleton className="h-9 w-56" />
    </div>
    {children}
  </>
);

export default PageSkeleton;
