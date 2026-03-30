"use client"

import { useState } from "react"
import { signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"

export default function DeleteAccountSection() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [confirmation, setConfirmation] = useState("")
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function openDialog() {
    setIsDialogOpen(true)
    setConfirmation("")
    setError(null)
  }

  function closeDialog() {
    setIsDialogOpen(false)
    setConfirmation("")
    setError(null)
  }

  async function handleDelete() {
    if (confirmation !== "DELETE") {
      setError('Please type "DELETE" to confirm account deletion.')
      return
    }

    setIsDeleting(true)
    setError(null)

    try {
      const response = await fetch("/api/patient/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: "DELETE" }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error ?? "Failed to delete account. Please try again.")
        setIsDeleting(false)
        return
      }

      await signOut({ callbackUrl: "/" })
    } catch {
      setError("An unexpected error occurred. Please try again.")
      setIsDeleting(false)
    }
  }

  return (
    <div className="mt-8 rounded-lg border border-destructive/40 p-6">
      <h2 className="text-lg font-semibold text-destructive">Delete Account</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Permanently delete your account. This action cannot be undone. All your upcoming
        appointments will be cancelled.
      </p>

      <Button
        variant="destructive"
        className="mt-4"
        onClick={openDialog}
        disabled={isDeleting}
      >
        Delete Account
      </Button>

      {isDialogOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        >
          <div className="mx-4 w-full max-w-md rounded-lg bg-background p-6 shadow-xl">
            <h3 id="delete-dialog-title" className="text-lg font-semibold">
              Confirm Account Deletion
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              This will permanently delete your account and cancel all upcoming
              appointments. Type{" "}
              <span className="font-mono font-bold text-destructive">DELETE</span> to
              confirm.
            </p>

            <div className="mt-4 space-y-2">
              <label htmlFor="delete-confirmation" className="text-sm font-medium">
                Type DELETE to confirm
              </label>
              <input
                id="delete-confirmation"
                type="text"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                placeholder="DELETE"
                className="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-destructive"
                disabled={isDeleting}
              />
            </div>

            {error && (
              <div className="mt-3 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="mt-6 flex gap-3">
              <Button
                variant="destructive"
                className="flex-1"
                onClick={handleDelete}
                disabled={isDeleting || confirmation !== "DELETE"}
              >
                {isDeleting ? "Deleting..." : "Delete My Account"}
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={closeDialog}
                disabled={isDeleting}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
