// Define el campo de entrada reutilizable para formularios.

import * as React from "react";
import { cn } from "cn";

const Input = React.forwardRef(function Input({ className, type = "text", ...props }, ref) {
  return (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      className={cn("ui-input", className)}
      {...props}
    />
  );
});

export { Input };
