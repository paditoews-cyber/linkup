'use client';

interface Props {
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({ title, message, onConfirm, onCancel }: Props) {
  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-end sm:items-center justify-center z-50 p-4"
      onClick={onCancel}
    >
      <div
        className="bg-[#252830] rounded-2xl w-full max-w-sm p-6 space-y-4"
        onClick={e => e.stopPropagation()}
      >
        <h3 className="text-white font-bold text-lg">{title}</h3>
        <p className="text-white/60 text-sm">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl bg-white/8 text-white/70 font-medium hover:bg-white/12 transition-colors"
          >
            Abbrechen
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 rounded-xl bg-red-500/80 text-white font-semibold hover:bg-red-500 transition-colors"
          >
            Löschen
          </button>
        </div>
      </div>
    </div>
  );
}
