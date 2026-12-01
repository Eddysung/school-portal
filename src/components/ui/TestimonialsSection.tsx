import React from 'react';

const TestimonialsSection = () => {

  
  const reviews = [
    {
      id: 1,
      stars: 5,
      starColor: 'text-[#E0533C]', // Red/Coral
      text: `“Alexahills School is undoubtedly the best School in Lagos for it's commitment and responsibility towards pupils.”`,
      author: 'Mr. Frank Eze',
      role: 'Dad of two',
    },
    {
      id: 2,
      stars: 5,
      starColor: 'text-[#A78BFA]', // Purple
      text: `“What my child is today is because of the AlexaHills School. The teachers are very helpful and committed towards students.”`,
      author: 'Engr. Femi Segun',
      role: 'Parent of a reluctant reader',
    },
    {
      id: 3,
      stars: 5,
      starColor: 'text-[#E0533C]', // Red/Coral
      text: `"My time in Alexahills school was one of the most memorable parts of my life though I was quite young. It was my first formal learning environment and where I first discovered the joy of learning and it built the foundation for who I am today."`,
      author: 'Alumni',
      role: 'Former student',
    },
  ];

  return (
    <section className="bg-[#FAF6F0] py-16 px-6 md:px-12 lg:px-24 font-sans min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12 gap-6">
          <div>
            <span className="text-[#C2624D] text-xs font-bold tracking-widest uppercase block mb-3">
              STUDENT & PARENT REVIEWS
            </span>
            <h2 className="text-4xl md:text-5xl font-serif text-[#1F1610] tracking-tight leading-tight">
              What Our Parents Say <br /> About US
            </h2>
          </div>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews?.map((review) => (
            <div 
              key={review.id} 
              className="bg-white rounded-3xl p-8 flex flex-col justify-between border border-[#EFEBE4] shadow-sm hover:shadow-md transition-shadow duration-200"
            >
              <div>
                {/* Individual Card Stars */}
                <div className={`flex ${review.starColor} mb-6`}>
                  {[...Array(review?.stars)].map((_, i) => (
                    <svg key={i} className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>

                {/* Review Text */}
                <p className="text-[#3A332E] text-base leading-relaxed mb-6 font-medium">
                  {review.text}
                </p>
              </div>

              {/* Footer / Author Details */}
              <div>
                <hr className="border-[#EFEBE4] mb-4" />
                <h4 className="text-[#1F1610] font-bold text-sm mb-0.5">
                  {review.author}
                </h4>
                <p className="text-[#8A827B] text-xs">
                  {review.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
