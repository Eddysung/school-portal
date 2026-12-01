

const LearningPrograms = () => {
  
  // Mock data representing the 5 learning programs with real image concepts from the UI
const programs = [
  {
    id: 1,
    category: 'READING',
    title: 'Story Explorers',
    description: 'Phonics to fluent chapter books through illustrated adventures and read-aloud coaching.',
    bgImage: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&q=80&w=600',
    dotColor: 'bg-[#E0533C]',
    textColor: 'text-[#E0533C]',
    isLarge: true,
  },
  {
    id: 2,
    category: 'MATHEMATICS',
    title: 'Number Quest',
    description: 'Playful problem-solving that turns counting, fractions, and logic into a game worth winning.',
    bgImage: 'https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?auto=format&fit=crop&q=80&w=600',
    dotColor: 'bg-[#3B82F6]',
    textColor: 'text-[#3B82F6]',
    isLarge: true,
  },
  {
    id: 3,
    category: 'CREATIVITY',
    title: 'Maker Studio',
    description: 'Art, music, and hands-on science projects that reward curiosity over correctness.',
    bgImage: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=500',
    dotColor: 'bg-[#6366F1]',
    textColor: 'text-[#6366F1]',
    isLarge: false,
  },
  {
    id: 4,
    category: 'LANGUAGE',
    title: 'World Voices',
    description: 'Spanish, French, and Mandarin taught through songs, stories, and friendly conversation.',
    bgImage: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=500',
    dotColor: 'bg-[#F59E0B]',
    textColor: 'text-[#F59E0B]',
    isLarge: false,
  },
  {
    id: 5,
    category: 'WELLBEING',
    title: 'Calm & Focus',
    description: 'Mindful breaks and confidence-building habits that help learning actually stick.',
    bgImage: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=500',
    dotColor: 'bg-[#10B981]',
    textColor: 'text-[#10B981]',
    isLarge: false,
  },
];

  return (
    <section className="w-full max-w-[1200px] mx-auto px-5 py-16 bg-[#FAF8F5] text-[#2D2D2D] font-sans">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-12">
        <div className="flex-1 min-w-[300px]">
          <span className="text-xs font-bold tracking-widest text-[#E0533C] uppercase">
            LEARNING PROGRAMS
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold mt-3 tracking-tight">
            Five worlds, one curious kid
          </h2>
        </div>
        <div className="flex-1 max-w-[480px] min-w-[280px]">
          <p className="text-lg leading-relaxed text-[#555555]">
            Every program blends short guided lessons with hands-on play — so screen time turns into real understanding.
          </p>
        </div>
      </header>

      {/* Grid Layout for Programs */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
        {programs.map((program) => (
          <div 
            key={program.id} 
            className={`group bg-white rounded-[24px] overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-all duration-200 transform hover:-translate-y-1 ${
              program.isLarge ? 'md:col-span-3' : 'md:col-span-2'
            }`}
          >
            {/* Visual Cover/Image Half */}
            <div 
              className="h-[200px] bg-cover bg-center bg-[#E2E8F0] relative"
              style={{ backgroundImage: `url(${program.bgImage})` }}
            >
              {/* Overlay elements can be rendered here */}
            </div>

            {/* Content Half */}
            <div className="p-8 flex flex-col flex-grow">
              <div className="flex items-center gap-2 mb-4">
                <span className={`w-2 h-2 rounded-full ${program.dotColor}`}></span>
                <span className="text-xs font-bold tracking-wider text-zinc-500 uppercase">
                  {program.category}
                </span>
              </div>
              
              <h3 className="text-2xl font-bold mb-3">
                {program.title}
              </h3>
              
              <p className="text-sm leading-relaxed text-zinc-600 mb-8 flex-grow">
                {program.description}
              </p>
              
              <a 
                href={`#explore-${program.id}`} 
                className="text-sm font-semibold inline-flex items-center gap-1.5 w-fit group-hover:text-black transition-colors"
              >
                Explore program 
                <span className="transform transition-transform group-hover:translate-x-1">
                  →
                </span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
export default LearningPrograms;