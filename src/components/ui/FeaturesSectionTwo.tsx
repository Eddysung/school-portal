"use client";

import Image from "next/image";
import CtaButtons from "@/components/ui/CtaButtons";


const FeaturesSectionTwo = () => {

  
    const affiliations = [
      {
        icon: "/images/world.png",
      },
      {
        icon: "/images/building.png",
      },
    ];

  return (
    <div className="bg-[#263856] text-white min-h-screen font-sans p-8 md:p-16 flex items-center justify-center">
      <div className="w-full grid grid-cols-1 gap-12 items-center">
        
        {/* Left Column: Heading and Image */}
        <div className="space-x-8 w-full grid grid-cols-1 lg:grid-cols-2 items-center">
          
          <div className="rounded-3xl overflow-hidden aspect-[4/3] bg-emerald-900/50">
            <Image
                src="/images/directortwo.png"
                alt="Teacher interacting with children in a classroom" 
                width={800}
                height={600}
                className="w-full h-full object-fit"
              />
          </div>

          <div className="space-y-4 mt-3">
            <span className="text-amber-500 uppercase tracking-widest text-lg font-semibold block">
              Dear Esteemed Parents, Guardians, Pupils, and Visitors,
            </span>
            {/* <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-medium leading-tight">
              Director of Studies Welcomes You to AlexaHills Schools.
            </h1> */}
            <p className="text-[#A3B899] text-base md:text-lg max-w-xl leading-relaxed">
              It is with great pleasure that I welcome you to Alexahills School. Our institution stands as a beacon of excellence, dedicated to providing high-quality education that nurtures the mind, strengthens character, and equips our learners for a dynamic future.

At Alexahills, we are committed to a holistic approach to education—balancing academic rigor with creativity, innovation, moral values, and life skills. We believe that every child is unique, with talents waiting to be discovered, and it is our responsibility to provide the environment and opportunities for each learner to thrive.

Our team of passionate and professional educators ensures that teaching goes beyond the classroom, inspiring curiosity, leadership, and resilience. Together with the unwavering support of our parents and community, we foster a culture where excellence is not just expected but achieved.

As you explore our school, either online or in person, I invite you to partner with us in shaping the future of our children. At Alexahills School, we are not only preparing pupils for success in examinations but also for life, we believe every child that starts here go far.

Welcome to a community where learning is celebrated, and every child is encouraged to shine.
            </p>
            <span className="uppercase tracking-widest text-xs font-semibold block">
              - Warm regards, <br />
                Mrs. Nneka Adibe <br />
                Head of School, ABS.
            </span>
          </div>

        </div>

        <div className="w-full flex items-center justify-center flex-col text-center border-t border-amber-200/60 pt-10">
            <h2 className="text-3xl md:text-5xl font-normal text-white font-bold leading-tight mx-auto">
              Because Your Child Deserves To Shine
            </h2>
            <p className="text-white text-base md:text-lg max-w-xl leading-relaxed pt-3">
              We strive to provide highest quality education, bridging your child's success with well formed infrastructure of knowledge and resources. <br /><br />
              AlexaHills Schools is a Conducive school with a Healthy ethos. At AlexaHills, we nurture sprout to legend. We accept SPROUTS in the beginning of life, fragile in their key stage of development, nurture them and help them spring upright with love.
            </p>
            <h4 className="text-lg md:text-2xl font-normal text-white font-bold leading-tight mx-auto py-3 mt-5">
              Request Admissions Info
            </h4>
            <div className="mx-auto">
              <CtaButtons />
            </div>
        </div>\

        <div className="w-full bg-[#FFD700] flex items-center flex-col text-center">
            <h2 className="text-3xl md:text-5xl font-normal text-black font-bold leading-tight mx-auto">
              Affiliations
            </h2>
        </div>

        {/* Right Column: Feature Cards Grid */}
        <div className="flex max-w-2xl space-x-8 lg:mt-0 mx-auto">
          {affiliations.map((feature, index) => (
            <div 
              key={index} 
              className="bg-[#1C4E38] rounded-3xl border border-[#276147] flex space-x-4 hover:border-amber-500/30 transition-colors duration-300"
            >
              <div className="bg-[#123E2B]/50 p-1 rounded-2xl w-fit">
                  <Image
                    src={feature.icon}
                    alt="play thumbnail"
                    width={40}
                    height={40}
                    className="w-10 h-10 text-amber-500"
                  />
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default FeaturesSectionTwo;
