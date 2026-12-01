"use client";

import Image from "next/image";

const FeaturesSection = () => {

  
  const features = [
    {
      icon: "/images/world.png",
      title: "British & Nigerian Curricula",
    },
    {
      icon: "/images/building.png",
      title: "Great Learning Environment",
    },
    {
      icon: "/images/good.png",
      title: "Qualified Teachers",
    },
    {
      icon: "/images/tech.png",
      title: "Technology",
    },
    {
      icon: "/images/activity.png",
      title: "Rich Curriculum Activities",
    },
    {
      icon: "/images/standard.png",
      title: "Standard Facilities",
    }
  ];

  return (
    <div id="director" className="bg-[#123E2B] text-white min-h-screen font-sans p-8 md:p-16 flex items-center justify-center">
      <div className="w-full grid grid-cols-1 gap-12 items-center">
        
        {/* Left Column: Heading and Image */}
        <div className="space-x-8 w-full grid grid-cols-1 lg:grid-cols-2 items-center">
          
          <div className="rounded-3xl overflow-hidden aspect-[4/3] bg-emerald-900/50">
            <Image
              src="/images/director.jpg"
              alt="image"
              width={800}
              height={600}
              className="w-full h-full object-fit"
            />
          </div>

          <div className="space-y-4 mt-3">
            <span className="text-amber-500 uppercase tracking-widest text-lg font-semibold block">
              Director of Studies Welcomes You to AlexaHills Schools.
            </span>
            {/* <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-medium leading-tight">
              Director of Studies Welcomes You to AlexaHills Schools.
            </h1> */}
            <p className="text-[#A3B899] text-base md:text-lg max-w-xl leading-relaxed">
              We are delighted to welcome you to Alexahills Schools and look forward to working with you to support your children through the year. Alexahills Schools prides herself on strong and supportive national educational standards that distinguish us as Epitome of Excellence. We consider your child's education to be a collaborative process that requires close links between home and school. Our educators are kind, supportive, and nurturing. The school Core value (GEMS) has been the driving force of great achievement in the life of our pupils. We see every opportunity in our children's year life stages and we nurture them into legends. Give us that champ and we will make him/ her a champion. The standard is here, the structure is here. We stand for value and quicker transformation. Alexahills school is a great place to learn.
            </p>
            <span className="uppercase tracking-widest text-xs font-semibold block">
              - Lady Dr. Chinelo Ugochukwu, Ph.D
            </span>
          </div>

        </div>

        <div className="w-full text-center border-t border-amber-200/60 pt-5">
            <h2 className="text-3xl md:text-5xl font-normal text-white font-bold leading-tight mx-auto">
              Why AlexaHills Schools
            </h2>
        </div>

        {/* Right Column: Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 self-start lg:mt-0">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="bg-[#1C4E38] p-8 rounded-3xl border border-[#276147] flex space-x-4 hover:border-amber-500/30 transition-colors duration-300"
            >
              <div className="bg-[#123E2B]/50 p-3 rounded-2xl w-fit">
                {/* {feature.icon} */}
                <img
                    className="w-10 h-10 text-amber-500"
                    src={feature.icon}
                    alt="play thumbnail"
                  />
              </div>
              <h3 className="text-xl text-center align-center justify-center font-semibold text-white p-3">
                {feature.title}
              </h3>
              {/* <p className="text-[#A3B899] text-sm leading-relaxed">
                {feature.description}
              </p> */}
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default FeaturesSection;
