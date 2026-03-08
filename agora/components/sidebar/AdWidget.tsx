import React from 'react';

export const AdWidget: React.FC = () => {
  return (
    <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-6 mb-6 border border-white/10 relative overflow-hidden group hover:border-yellow-400/30 transition-all duration-500 hover:shadow-xl hover:shadow-yellow-400/10">
      <div className="absolute top-3 right-3 text-xs bg-gray-700/80 backdrop-blur-sm text-gray-300 px-2 py-1 rounded-full border border-white/20 group-hover:bg-yellow-400/20 group-hover:text-yellow-200 transition-all duration-300">
        Sponsorisé
      </div>
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-yellow-400 rounded-xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
          <span className="text-gray-900 font-black text-lg group-hover:animate-pulse">A</span>
        </div>
        <div className="flex-1">
          <h4 className="text-lg font-black text-white mb-2 group-hover:text-yellow-400 transition-colors duration-300">Agora Premium</h4>
          <p className="text-gray-300 text-sm leading-relaxed mb-4 group-hover:text-gray-200 transition-colors">
            Contenu exclusif, badges spéciaux et expériences uniques pour les membres premium.
          </p>
          <button className="bg-yellow-400 hover:bg-yellow-300 text-gray-950 font-bold text-sm px-6 py-2 rounded-full transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-yellow-400/30 group-hover:animate-pulse">
            Découvrir →
          </button>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400/0 via-yellow-400/50 to-yellow-400/0 scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
    </div>
  );
};

export default AdWidget;
