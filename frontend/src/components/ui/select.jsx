// Define el selector reutilizable para formularios.

import * as React from "react";
import { cn } from "cn";

const Select = React.forwardRef(function Select({ className, ...props }, ref) {
  return (
    <select
      ref={ref}
      data-slot="select"
      className={cn("ui-select", className)}
      {...props}
    />
  );
});

export { Select };
