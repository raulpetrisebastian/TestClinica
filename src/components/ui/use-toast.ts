"use client"

/**
 * useToast hook — lightweight toast state management.
 * Follows shadcn/ui's standalone (non-Radix) toast pattern for minimal dependencies.
 */

import * as React from "react"
import type { ToastVariant } from "./toast"

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface ToastItem {
  id: string
  title?: string
  description?: string
  variant?: ToastVariant
  duration?: number
}

type ToastAction =
  | { type: "ADD"; toast: ToastItem }
  | { type: "REMOVE"; id: string }

interface ToastState {
  toasts: ToastItem[]
}

// ─── Reducer ───────────────────────────────────────────────────────────────────

function toastReducer(state: ToastState, action: ToastAction): ToastState {
  switch (action.type) {
    case "ADD":
      return { toasts: [...state.toasts, action.toast] }
    case "REMOVE":
      return { toasts: state.toasts.filter((t) => t.id !== action.id) }
    default:
      return state
  }
}

// ─── Singleton listeners for global toast ─────────────────────────────────────

type Listener = (action: ToastAction) => void
const listeners: Listener[] = []

let memoryState: ToastState = { toasts: [] }

function dispatch(action: ToastAction) {
  memoryState = toastReducer(memoryState, action)
  listeners.forEach((listener) => listener(action))
}

// ─── toast() public API ───────────────────────────────────────────────────────

let count = 0

function genId(): string {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

export function toast(props: Omit<ToastItem, "id">) {
  const id = genId()
  const duration = props.duration ?? 5000

  dispatch({ type: "ADD", toast: { ...props, id } })

  if (duration > 0) {
    setTimeout(() => {
      dispatch({ type: "REMOVE", id })
    }, duration)
  }

  return id
}

// ─── useToast hook ─────────────────────────────────────────────────────────────

export function useToast() {
  const [state, setState] = React.useState<ToastState>(memoryState)

  React.useEffect(() => {
    const listener: Listener = () => {
      setState({ ...memoryState })
    }
    listeners.push(listener)
    return () => {
      const index = listeners.indexOf(listener)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  return {
    toasts: state.toasts,
    toast,
    dismiss: (id: string) => dispatch({ type: "REMOVE", id }),
  }
}
