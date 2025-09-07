export const ThreadListItemSkeleton = () => (
  <div className="w-full rounded-lg border border-gray-200 bg-white p-3">
    <div className="shimmer h-4 w-3/4 rounded bg-gray-200" />
    <div className="mt-2 flex items-center gap-3">
      <span className="inline-flex items-center gap-1">
        <span className="shimmer h-[14px] w-[14px] rounded bg-gray-200" />
        <span className="shimmer h-3 w-20 rounded bg-gray-200" />
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="shimmer h-[14px] w-[14px] rounded bg-gray-200" />
        <span className="shimmer h-3 w-10 rounded bg-gray-200" />
      </span>
    </div>
  </div>
);

export const MessageSkeleton = () => (
  <div className="rounded-lg p-2">
    <div className="flex items-start gap-3">
      <div className="shimmer h-7 w-7 rounded-full bg-gray-200" />
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <div className="shimmer h-4 w-32 rounded bg-gray-200" />
          <div className="shimmer h-3 w-24 rounded bg-gray-200" />
        </div>
        <div className="shimmer mt-1 h-3 w-64 rounded bg-gray-200" />
        <div className="shimmer mt-1 h-3 w-80 rounded bg-gray-200" />
      </div>
    </div>
  </div>
);
