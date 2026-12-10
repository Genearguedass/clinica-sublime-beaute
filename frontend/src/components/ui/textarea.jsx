// Define el campo reutilizable para texto de varias líneas.

import * as React from "react";
import { cn } from "cn";

const Textarea = React.forwardRef(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      data-slot="textarea"
      className={cn("ui-textarea", className)}
      {...props}
    />
  );
});

export { Textarea };
