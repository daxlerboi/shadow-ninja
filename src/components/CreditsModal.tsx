import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface CreditsModalProps {
  onBack: () => void;
}

export const CreditsModal: React.FC<CreditsModalProps> = ({ onBack }) => {
  return (
    <div className="absolute inset-0 bg-[#08070a] flex flex-col text-stone-100 select-none z-30 p-4 md:p-8 overflow-y-auto">
      <div className="max-w-lg mx-auto w-full flex flex-col flex-1">
        <div className="flex items-center mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 bg-stone-900 hover:bg-stone-800 border border-stone-800 px-4 py-2 rounded-lg font-semibold text-sm transition whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>

        <h2 className="font-display text-3xl font-black text-stone-100 mb-4">
          Legend of the Shadow Ninja
        </h2>

        <div className="bg-stone-900/70 border border-stone-800 rounded-xl p-6 flex flex-col gap-5 text-sm text-stone-300 leading-relaxed">
          <p>
            When Lord Orochi and his Shadow Legion shattered the peace of the Shadow Kingdom, they stole the five Sacred Crystals and sealed the village guardians in iron cages across five cursed realms.
          </p>
          <p>
            Armed with an ancestral katana, razor shurikens, and the forbidden Shadow Dash art, young shinobi <strong className="text-stone-100">Kai</strong> sets out alone beneath the blood moon to reclaim what was lost.
          </p>

          <div className="border-t border-stone-800 pt-4">
            <h3 className="font-bold text-stone-100 mb-2">Shinobi Techniques</h3>
            <ul className="space-y-1.5 text-xs text-stone-400">
              <li><strong className="text-stone-200">Wall Slide &amp; Wall Jump:</strong> Press against vertical walls in mid-air and jump to scale steep towers.</li>
              <li><strong className="text-stone-200">Shadow Dash:</strong> Burst forward through enemies and wide chasms while slicing everything in your path.</li>
              <li><strong className="text-stone-200">Samurai Shields:</strong> Armored samurai deflect frontal shurikens—dash through them or strike from behind.</li>
              <li><strong className="text-stone-200">Hidden Scrolls:</strong> Every stage conceals 3 ancient scrolls along high rooftops or secret alcoves.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
