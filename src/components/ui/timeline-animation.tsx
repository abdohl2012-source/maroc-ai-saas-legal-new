import React from 'react';
import { cn } from "../../utils/cn";

export const TimelineContent = ({
  children,
  className,
  animationNum,
  timelineRef,
  customVariants,
  as: Component = "div",
  ...props
}: any) => {
  return (
    <Component className={cn(className)} {...props}>
      {children}
    </Component>
  );
};
