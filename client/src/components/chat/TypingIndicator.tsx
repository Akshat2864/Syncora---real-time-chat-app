const TypingIndicator = () => {
  return (
    <div className="flex justify-start">
      <div
        role="status"
        aria-label="Someone is typing"
        className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm bg-slate-800 px-4 py-4"
      >
        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />

        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />

        <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400" />
      </div>
    </div>
  );
};

export default TypingIndicator;