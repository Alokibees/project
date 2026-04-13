import { HTMLAttributes } from "react";

interface Props extends HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
}

export default function Card({ padding = "md", className = "", children, ...props }: Props) {
  const p = { none: "", sm: "p-4", md: "p-5", lg: "p-6" };
  return <div className={`card ${p[padding]} ${className}`} {...props}>{children}</div>;
}
