function FeedbackCard() {
  return (
    <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 mt-8">

      <h1 className="text-2xl font-bold text-white mb-6">
        AI Feedback
      </h1>

      <p className="text-green-400 mb-3">
        ✓ Good explanation
      </p>

      <p className="text-red-400 mb-3">
        ✗ Missing circular wait condition
      </p>

      <div className="mt-6">

        <h2 className="text-yellow-400 font-bold">
          Score: 8.5 / 10
        </h2>

      </div>

    </div>
  );
}

export default FeedbackCard;