"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Slider as SliderPrimitive } from "@animate-ui/react/primitives/radix-ui"

type ThumbProps = React.ComponentProps<typeof SliderPrimitive.Thumb>

type SliderProps = React.ComponentProps<typeof SliderPrimitive.Root> & {
  /**
   * Props for the thumbs. The thumb is the focusable role="slider", so labels go here.
   * Pass a function to label each thumb of a range on its own.
   */
  thumbProps?: ThumbProps | ((index: number) => ThumbProps)
}

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbProps,
  ...props
}: SliderProps) {
  const _values = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        : Array.isArray(defaultValue)
          ? defaultValue
          : [min, max],
    [value, defaultValue, min, max]
  )

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center py-2 select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col",
        className
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className="relative grow overflow-hidden rounded-full bg-muted data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-v select-none data-horizontal:h-full data-vertical:w-full"
        />
      </SliderPrimitive.Track>
      {Array.from({ length: _values.length }, (_, index) => {
        const own = typeof thumbProps === "function" ? thumbProps(index) : thumbProps
        return (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            {...own}
            className={cn(
              "relative block size-4 shrink-0 cursor-grab rounded-full border-2 border-v bg-card ring-v/25 transition-[box-shadow,background-color] select-none after:absolute after:-inset-2 hover:ring-4 focus-visible:ring-4 focus-visible:outline-none active:cursor-grabbing active:ring-4 disabled:pointer-events-none disabled:opacity-50",
              own?.className
            )}
          />
        )
      })}
    </SliderPrimitive.Root>
  )
}

export { Slider }
