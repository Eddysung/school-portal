"use client";

const HowItWorks = () => {

  
  const steps = [
    {
      number: '01',
      title: 'Meet your learner',
      description: "A 5-minute playful check-in maps your child's level, interests, and pace — no scores, no pressure.",
      numberColor: 'text-orange-500',
    },
    {
      number: '02',
      title: 'Get a daily path',
      description: "Each morning we serve a bite-sized mix of lessons tuned to yesterday's wins and wobbles.",
      numberColor: 'text-blue-500',
    },
    {
      number: '03',
      title: 'Learn through play',
      description: "Kids explore stories, puzzles, and projects — earning sprout points that make progress feel real.",
      numberColor: 'text-purple-500',
    },
    {
      number: '04',
      title: 'Grow with guidance',
      description: "Teachers and weekly reports keep everyone aligned, celebrating milestones along the way.",
      numberColor: 'text-teal-600',
    },
  ];


  return (
    <section className="bg-[#FAF6F0] py-16 px-4 min-h-screen flex flex-col justify-center items-center font-serif">
      <div className="max-w-6xl w-full text-center mb-12">
        <p className="text-orange-600 uppercase tracking-widest text-xs font-bold mb-4 font-sans">
          How It Works
        </p>
        <h2 className="text-3xl md:text-5xl font-normal text-gray-900 leading-tight max-w-2xl mx-auto">
          A learning routine kids actually look forward to
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl w-full">
        {steps.map((step, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100/50 flex flex-col justify-between min-h-[280px] transition-transform duration-300 hover:-translate-y-1"
          >
            <div>
              <span className={`block font-sans font-bold text-lg mb-6 \${step.numberColor}`}>
                {step.number}
              </span>
              <h3 className="text-xl font-semibold text-gray-900 mb-3 leading-snug">
                {step.title}
              </h3>
              <p className="text-gray-600 text-sm font-sans leading-relaxed">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HowItWorks;
