export function FieldError({ message }: { message: string | undefined }) {
  return message ? (
    <p className="mt-1 text-xs text-destructive">{message}</p>
  ) : null
}
