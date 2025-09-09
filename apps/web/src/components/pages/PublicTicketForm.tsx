import { useMutation } from "@apollo/client/react";
import { type FC, type FormEvent, useId, useMemo, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { CreateTicketDocument } from "@/graphql/generated/graphql";

const ticketSchema = z.object({
  email: z.string().email("Enter a valid email"),
  issue: z.string().min(10, "Please provide more details"),
  name: z.string().min(2, "Enter your name"),
  title: z.string().min(3, "Enter a short title")
});

type TicketInput = z.infer<typeof ticketSchema>;

const PublicTicketForm: FC = () => {
  const [values, setValues] = useState<TicketInput>({
    email: "",
    issue: "",
    name: "",
    title: ""
  });
  const nameId = useId();
  const emailId = useId();
  const issueId = useId();
  const titleId = useId();

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<null | { ok: boolean; message: string }>(
    null
  );

  const validation = useMemo(() => ticketSchema.safeParse(values), [values]);

  const [mutate, { loading: createLoading }] =
    useMutation(CreateTicketDocument);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setResult(null);
    const parsed = ticketSchema.safeParse(values);
    if (!parsed.success) return;

    setSubmitting(true);

    try {
      await mutate({
        variables: {
          email: parsed.data.email,
          issue: parsed.data.issue,
          name: parsed.data.name,
          title: parsed.data.title
        }
      });
      setResult({ message: "Submitted! We’ll be in touch soon.", ok: true });
      setValues({ email: "", issue: "", name: "", title: "" });
    } catch (err) {
      setResult({ message: (err as Error).message, ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-6">
      <header className="mb-6 text-center">
        <img
          alt="Roundhouse"
          className="mx-auto mb-3 size-10"
          height={40}
          loading="lazy"
          src="/roundhouse-logo.svg"
          width={40}
        />
        <h1 className="font-bold text-2xl">Submit a Support Ticket</h1>
        <p className="mt-1 text-gray-600 text-sm">
          No sign-in required. We’ll create a Discord thread for your case.
        </p>
      </header>
      <form
        className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        onSubmit={handleSubmit}
      >
        <div>
          <label className="block font-medium text-sm" htmlFor={nameId}>
            Name
          </label>
          <input
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            id={nameId}
            onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
            placeholder="Jane Doe"
            value={values.name}
          />
        </div>
        <div>
          <label className="block font-medium text-sm" htmlFor={emailId}>
            Email
          </label>
          <input
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            id={emailId}
            onChange={(e) =>
              setValues((v) => ({ ...v, email: e.target.value }))
            }
            placeholder="jane@example.com"
            type="email"
            value={values.email}
          />
        </div>
        <div>
          <label className="block font-medium text-sm" htmlFor={titleId}>
            Title
          </label>
          <input
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            id={titleId}
            onChange={(e) =>
              setValues((v) => ({ ...v, title: e.target.value }))
            }
            placeholder="e.g., Cannot log in"
            value={values.title}
          />
        </div>
        <div>
          <label className="block font-medium text-sm" htmlFor={issueId}>
            Issue
          </label>
          <textarea
            className="mt-1 min-h-28 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            id={issueId}
            onChange={(e) =>
              setValues((v) => ({ ...v, issue: e.target.value }))
            }
            placeholder="Describe what’s happening..."
            value={values.issue}
          />
        </div>
        {result ? (
          <div
            className={
              result.ok
                ? "rounded-md bg-green-50 p-2 text-green-800 text-sm"
                : "rounded-md bg-red-50 p-2 text-red-800 text-sm"
            }
          >
            {result.message}
          </div>
        ) : null}
        <div className="flex items-center justify-end">
          <Button
            disabled={submitting || createLoading || !validation.success}
            title="Create Ticket"
            type="submit"
          >
            {submitting || createLoading ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PublicTicketForm;
