import Image from "next/image";


const TopBanner = () => {


  const avatars = [
    { src: "/images/imgone.png", alt: "First user avatar" },
    { src: "/images/imgtwo.png", alt: "Second user avatar" },
    { src: "/images/imgthree.png", alt: "Third user avatar" },
    { src: "/images/imgfour.png", alt: "Fourth user avatar" },
  ];

  return (
    <div className="flex">
      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 py-12 md:py-3 lg:px-8">
        
        {/* Top Hero Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-24">
          
          {/* Left Column: Content */}
          <div className="lg:col-span-6 space-y-6">
            {/* Age Tag */}
            <div className="inline-flex items-center gap-2 bg-white px-4 py-1.5 rounded-full border border-gray-100 shadow-sm text-xs font-semibold uppercase tracking-wider text-gray-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              ALEXAHILLS
            </div>

            {/* Headline */}
            <h1 className="text-5xl md:text-6xl font-serif font-normal tracking-tight text-[#1E293B] leading-[1.1]">
              WELCOME TO <br />
              <span className="italic font-normal text-emerald-700 font-serif relative">
                ALEXAHILLS SCHOOLS
                <svg className="absolute -bottom-2 left-0 w-full h-2 text-emerald-400" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0,5 Q50,10 100,5" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            </h1>

            {/* Subtitle Description */}
            <p className="text-lg text-gray-600 leading-relaxed max-w-xl pt-2">
              We are dedicated in bringing out the best from every child and we mentor a place where every child counts
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4 pt-4">
              <button className="bg-emerald-800 hover:bg-emerald-900 text-white font-medium px-8 py-4 rounded-full transition-all duration-200 transform hover:-translate-y-0.5 shadow-md flex items-center gap-2">
                Enroll Now
                  <Image
                    src="/images/forward.png"
                    alt="image"
                    width={18}
                    height={18}
                    className="w-4 h-4 [filter:invert(1)_brightness(100)]"
                  />
              </button>
              <button className="bg-white hover:bg-gray-50 text-gray-800 font-medium px-8 py-4 rounded-full transition-all duration-200 shadow-sm border border-gray-200 flex items-center gap-2">
                <span className="bg-orange-500 p-1.5 rounded-full text-white">
                  <Image
                    src="/images/forward.png"
                    alt="image"
                    width={14}
                    height={14}
                    className="w-3 h-3 [filter:invert(1)_brightness(100)]"
                  />
                </span>
                Contact Us
              </button>
            </div>

            {/* Social Proof */}
            <div className="flex flex-col items-start gap-3 pt-6 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex shrink-0 -space-x-3">
                {avatars.map((avatar) => (
                  <Image
                    key={avatar.src}
                    src={avatar.src}
                    alt={avatar.alt}
                    width={40}
                    height={40}
                    className="relative inline-block h-10 w-10 rounded-full object-cover ring-2 ring-[#FFFBEB] transition-transform duration-200 ease-out hover:z-10 hover:-translate-y-1 hover:scale-105"
                  />
                ))}
              </div>
              <div className="text-sm leading-snug">
                <span className="block font-bold text-gray-900">
                  2 Campuses, 50+ Staff, 300+ Pupils
                </span>
                <span className="text-gray-500">learning together</span>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Photo Matrix Grid */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            
            {/* Box 1: Astronaut kid (Orange) */}
            <div className="bg-[#FF6B4A] rounded-2xl overflow-hidden aspect-square relative flex items-center justify-center p-6 group transition-transform duration-300 hover:scale-[1.02]">
              <Image
                src="https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=400&q=80" 
                alt="image"
                width={800}
                height={600}
                className="w-full h-full object-cover rounded-xl"
              />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-xs font-bold px-2.5 py-1 rounded-md shadow-sm">
                🚀 Space & Logic
              </div>
            </div>

            {/* Box 2: Girl on chair (Blue) */}
            <div className="bg-[#3B82F6] rounded-2xl overflow-hidden aspect-square relative flex items-center justify-center p-6 group transition-transform duration-300 hover:scale-[1.02]">
              <Image
                src="https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=400&q=80" 
                alt="image"
                width={800}
                height={600}
                className="w-full h-full object-cover rounded-xl"
              />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-xs font-bold px-2.5 py-1 rounded-md shadow-sm">
                🌍 Global Perspective
              </div>
            </div>

            {/* Box 3: Boy with Robot (Purple) */}
            <div className="bg-[#A855F7] rounded-2xl overflow-hidden aspect-square relative flex items-center justify-center p-6 group transition-transform duration-300 hover:scale-[1.02]">
              <Image
                src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80" 
                alt="image"
                width={800}
                height={600}
                className="w-full h-full object-cover rounded-xl"
              />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-xs font-bold px-2.5 py-1 rounded-md shadow-sm">
                🤖 Tech & Coding
              </div>
            </div>

            {/* Box 4: Boy sketching (Yellow locker motif) */}
            <div className="bg-[#F59E0B] rounded-2xl overflow-hidden aspect-square relative flex items-center justify-center p-6 group transition-transform duration-300 hover:scale-[1.02]">
              <Image
                src="https://images.unsplash.com/photo-1596464716127-f2a82984de30?auto=format&fit=crop&w=400&q=80"
                alt="image"
                width={800}
                height={600}
                className="w-full h-full object-cover rounded-xl"
              />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-xs font-bold px-2.5 py-1 rounded-md shadow-sm">
                🎨 Arts & Sports
              </div>
            </div>

          </div>
        </div>
        

        {/* viion amd Mission Pillars */}

        <div id="vision" className="w-full text-center border-t border-amber-200/60 pt-5">
            <h2 className="text-3xl md:text-5xl font-normal text-gray-900 leading-tight mx-auto">
              Vision & Mission
            </h2>
        </div>

        {/* viion amd Mission Pillars */}
        <div className="pt-3 grid grid-cols-1 md:grid-cols-2 gap-8">
                    
          {/* Pillar 1: grace */}
          <div className="flex flex-col items-start gap-4 p-4 rounded-xl hover:bg-amber-50/50 transition-colors">
            <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 shadow-inner">
                  <Image
                    src="/images/atom.png"
                    alt="image"
                    width={80}
                    height={80}
                    className="h-20 w-20"
                  />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Vision</h3>
              <p className="text-gray-500 text-base mt-0.5">We believe in building a conductive structure with a good atmosphere for learning which inspires a positive changes in our pupils with a minimum timeline and with no respect to a child's learning abilities. This we achieve with gracefulness and loving Mentorship style.</p>
            </div>
          </div>

          {/* Pillar 2: Science */}
          <div className="flex flex-col items-start gap-4 p-4 rounded-xl hover:bg-amber-50/50 transition-colors">
            <div className="p-3 bg-purple-50 rounded-xl text-purple-600 shadow-inner">
                  <Image
                    src="/images/building.png"
                    alt="image"
                    width={80}
                    height={80}
                    className="h-20 w-20"
                  />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Mission</h3>
              <p className="text-gray-500 text-base mt-0.5">
Alexahills Schools recognizes each stage of development of a child and handles every child uniquely, to create a special values to attain moral and Academic excellence, a caring and creative environment that emphasizes on the social, emotional, physical and intellectual development of each pupils.</p>
            </div>
          </div>

        </div>

        <div className="w-full text-center border-t border-amber-200/60 pt-14">
            <h2 className="text-3xl md:text-5xl font-normal text-gray-900 leading-tight mx-auto">
              Core Values
            </h2>
        </div>

        {/* Bottom Feature Core Pill Pillars */}
        <div className="pt-3 grid grid-cols-1 md:grid-cols-4 gap-8">
                    
          {/* Pillar 1: grace */}
          <div className="flex flex-col items-start gap-4 p-4 rounded-xl hover:bg-amber-50/50 transition-colors">
            <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 shadow-inner">
                <Image
                  src="/images/grace.png"
                  alt="image"
                  width={40}
                  height={40}
                  className="h-10 w-10"
                />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">GRACEFULNESS</h3>
              <p className="text-gray-500 text-base mt-0.5">We prepare our pupils to be courteous (we have a particular style for greeting adults) boys bow and girls courtesy, show gratitude for life, walk tall and never be intimidated.</p>
            </div>
          </div>

          {/* Pillar 2: Science */}
          <div className="flex flex-col items-start gap-4 p-4 rounded-xl hover:bg-amber-50/50 transition-colors">
            <div className="p-3 bg-purple-50 rounded-xl text-purple-600 shadow-inner">
              {/* <Atom className="w-6 h-6" /> */}
              
                  {/* <img
                    className="h-10 w-10"
                    src={excel}
                    alt="atom"
                  /> */}
                  <Image
                    src="/images/excel.png"
                    alt="image"
                    width={40}
                    height={40}
                    className="h-10 w-10"
                  />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">EXCELLENCE</h3>
              <p className="text-gray-500 text-base mt-0.5">Developing yourself as a mentor and knowing what the school is required and expected of a good coach. Imbibing in the children discipline. Being the best educator any child has come across. Self-respect and respect for authority.</p>
            </div>
          </div>

          {/* Pillar 3: Creativity */}
          <div className="flex flex-col items-start gap-4 p-4 rounded-xl hover:bg-amber-50/50 transition-colors">
            <div className="rounded-xl text-rose-600 shadow-inner">
                  <Image
                    src="/images/mentor.png"
                    alt="image"
                    width={56}
                    height={56}
                    className="h-14 w-14"
                  />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">MENTORING</h3>
              <p className="text-gray-500 text-base mt-0.5">All round, in habits…little things that matters, show support for the system, support to a child with low ability. Preserve schools properties and culture. Developing of one's self.</p>
            </div>
          </div>

          {/* Pillar 3: Creativity */}
          <div className="flex flex-col items-start gap-4 p-4 rounded-xl hover:bg-amber-50/50 transition-colors">
            <div className="rounded-xl text-rose-600 shadow-inner">
                  <Image
                    src="/images/social.png"
                    alt="image"
                    width={56}
                    height={56}
                    className="h-14 w-14"
                  />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">SOCIABILITY</h3>
              <p className="text-gray-500 text-base mt-0.5">No man is an island, you should be present in the outer world…take the children into the 21st century and not backward. Be happy and build a culture of happiness in you. No one can make you happy but yourself…determination is key. Practice makes perfection, find your place and know what gladdens your heart.</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default TopBanner;
