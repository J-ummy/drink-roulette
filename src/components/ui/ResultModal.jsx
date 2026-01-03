import React from 'react';
import Button from './Button';

const ResultModal = ({ result, onClose }) => {
  if (!result) return null;
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-white text-gray-900 p-8 rounded-2xl shadow-2xl max-w-sm w-full text-center border-4 border-yellow-500 transform scale-100 animate-bounceIn">
        <h2 className="text-2xl font-bold mb-4 text-purple-600">🎉 結果出爐 🎉</h2>
        <p className="text-4xl font-black mb-6">{result}</p>
        <Button onClick={onClose} className="bg-purple-600 text-white hover:bg-purple-700 w-full">
          再玩一次
        </Button>
      </div>
    </div>
  );
};

export default ResultModal;

