"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Accordion as AccordionPrimitive } from "@animate-ui/react/primitives/radix-ui"
import { ChevronDownIcon } from "lucide-react"
import { disclosureCss } from "@/lib/motion"

function Accordion({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  )
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={className}
      {...props}
    />
  )
}

function AccordionHeader({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Header>) {
  return (
    <AccordionPrimitive.Header
      data-slot="accordion-header"
      className={className}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Trigger
      data-slot="accordion-trigger"
      className={cn("group/accordion-trigger text-left outline-none", className)}
      {...props}
    />
  )
}

/** Chevron that turns with the panel, on the same disclosure timing. */
function AccordionChevron({ className }: { className?: string }) {
  return (
    <ChevronDownIcon
      aria-hidden="true"
      data-slot="accordion-trigger-icon"
      style={{
        transitionDuration: `${disclosureCss.duration}ms`,
        transitionTimingFunction: disclosureCss.easing,
      }}
      className={cn(
        "pointer-events-none shrink-0 transition-transform group-aria-expanded/accordion-trigger:rotate-180 motion-reduce:transition-none",
        className
      )}
    />
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="overflow-hidden"
      {...props}
    >
      <div className={className}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export {
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionTrigger,
  AccordionChevron,
  AccordionContent,
}
