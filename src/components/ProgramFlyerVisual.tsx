import React, { useState, useEffect } from 'react';
import { UpcomingProgram } from '../data/upcomingPrograms';

interface ProgramFlyerVisualProps {
  program: UpcomingProgram;
  aspectClass?: string;
}

export default function ProgramFlyerVisual({
  program,
  aspectClass = 'aspect-[4/5]',
}: ProgramFlyerVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [program.flyerImage]);

  if (program.flyerImage && !imgFailed) {
    return (
      <div
        className={`bg-white border border-hairline ${aspectClass} overflow-hidden flex items-center justify-center`}
      >
        <img
          src={program.flyerImage}
          alt={`${program.title} flyer`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`bg-obsidian text-white p-8 sm:p-10 ${aspectClass} flex flex-col justify-between border border-hairline`}
    >
      <div>
        <p className="text-gold-light text-xs font-semibold tracking-[0.14em] mb-3">
          {program.category}
        </p>
        <h3 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight">
          {program.title}
        </h3>
      </div>
      <div className="border-t border-white/15 pt-5 text-sm text-[#DFD1CC] space-y-1 tabular-nums">
        <p className="font-semibold text-white">{program.date}</p>
        <p>{program.time}</p>
      </div>
    </div>
  );
}
