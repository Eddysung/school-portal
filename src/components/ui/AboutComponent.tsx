import React from 'react';
import Image from 'next/image';
import CtaButtons from "@/components/ui/CtaButtons";
import FormButtons from "@/components/ui/FormButtons";

const AboutComponent = () => {

  const openPdf = (fileUrl: string) => {
    window.open(fileUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-[#263856] text-white min-h-screen font-sans p-8 md:p-16 flex items-center justify-center">
      <div className="w-full grid grid-cols-1 gap-12 items-center">
        {/* Left Column: Heading and Image */}
        <div className="space-x-8 w-full grid grid-cols-1 lg:grid-cols-2 items-center">
          <div className="relative rounded-3xl overflow-hidden aspect-[4/3] bg-emerald-900/50">
            <Image
              src="/images/aboutimg.png"
              alt="image"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>

          <div className="space-y-4 mt-3 mx-auto">
            <p className="text-white text-base md:text-lg text-justify max-w-2xl mx-auto leading-relaxed">
              At Alexahills we deliver the National Curriculum for England and Nigeria which offers a broad and balanced learning experience for our pupils. This provides us a structure that is engaging, relevant and dynamic. We believe our National Curriculum &apos;plus&apos; provides pupils with the essential knowledge they need to be educated citizens within a technology rich, Nigerian context. <br />
              The curriculum is divided into Foundation Stages and Key Stages. We begin with our Foundation Stage for children aged from two and a half to 5 years old. Key Stage one is for pupils in Years 1 to 2, followed by Key Stage 2 which covers Years 3 to 5. Every step of the way the pupils have a strong team of teachers, Heads of Year and Key Stage Coordinators working together to ensure their success. <br />
              All year groups in Key Stages 1 and 2 have lessons in English, Mathematics, Science, Personal, Social, Health and Economic Education, or PSHEE, and Topic which consists of History, Geography and Religious Education. Our amazing team of specialist teachers deliver Music, Art, Computing, French, Chinese, EFL, Physical Education and Swimming each week. To supplement this already rich curriculum we incorporate African Studies. It is important that children understand more about the heritage, geography and language of the continent in which they live. <br />
              We believe our curriculum prepares the pupils for the opportunities, responsibilities and experiences they will encounter as they grow. It is a curriculum filled with high aspirations, creativity and excitement, which fosters a lifelong love of learning. <br />
              Don&apos;t just take our word for it, book a tour and come to see for yourself.
            </p>

            <div className="mx-auto">
              <CtaButtons />
            </div>
          </div>
        </div>

        <div className="w-full flex items-center justify-center flex-col text-center border-t border-amber-200/60 pt-10">
          <h2 className="text-3xl md:text-5xl text-white font-bold leading-tight mx-auto">
            Admissions Procedure
          </h2>
          <p className="text-base md:text-xl text-white font-bold leading-tight mx-auto">
            (Primary &amp; PreSchool)
          </p>
          <p className="text-white text-base md:text-lg max-w-xl leading-relaxed pt-3">
            All prospective pupils registering at AlexaHills School will need to complete an application form. This form is to be returned to the Administrative Office with two passport photos, a copy of your child&apos;s birth certificate and their last school report. <br /><br />
            We look at two factors when placing a pupil at AHS, namely; their age and academic ability after writing an entrance examination. <br /><br />
            *Pupils entering Crèche should have been 3 months old.<br />
            *Nursery 1 child must have turned 2 years by 31st August.<br />
            *Nursery 2 child must have turned 3 years by 31st August.<br />
            *Reception child must have turned 4 years by 31st August.<br />
            *Primary session is from 5 years and above. <br /><br />
            Pupils coming into Nursery 2, Reception and Primary classes will be assessed based on their ages as well as an interview session, while the pupils for Crèche and Nursery 1 will only come for an interview with their parents.<br /><br />
            Once the entrance tests have been completed and marked, the result will be taken into consideration with the additional information provided before we offer them a place. <br /><br />
            A registration fee is also payable on return of each student's application form.
          </p>
          <h4 className="text-lg md:text-2xl text-white font-bold leading-tight mx-auto py-3 mt-5">
            Request Admissions Info
          </h4>
          <div className="mx-auto">
            <FormButtons
              onAmuwoClick={() => {}}
              onOkotaClick={() => {}}
            />

            {/* <FormButtons
              onAmuwoClick={() => openPdf('/forms/amuwo-admission-form.pdf')}
              onOkotaClick={() => openPdf('/forms/okota-admission-form.pdf')}
            /> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutComponent;
