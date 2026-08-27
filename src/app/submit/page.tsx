import SubmitForm from "@/components/SubmitForm";

export default function SubmitPage() {
  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-neutral-900">Submit a Data Point</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Bucket your internal level into a standardized band — that&apos;s what makes your entry
          comparable across companies.
        </p>
      </div>
      <SubmitForm />
    </main>
  );
}
