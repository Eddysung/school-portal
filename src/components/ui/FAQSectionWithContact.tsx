"use client";


import Image from "next/image";
import { FAQItem, FAQSectionWithContactProps } from "@/types/product";

const FAQSectionWithContact = ({faqData, toggleAccordion, handleFormSubmit, openIds, isModalOpen, setIsModalOpen, formData, setFormData, isSubmitted}: FAQSectionWithContactProps) => {

  return (
    <section className="bg-white min-h-screen py-16 px-6 md:px-12 lg:px-24 font-serif relative">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8">
        
        {/* Left Column: Heading & Support Info */}
        <div className="lg:col-span-5 flex flex-col justify-start pt-2">
          <span className="text-[#D36A4B] text-xs font-sans font-bold tracking-widest uppercase mb-4">
            Questions
          </span>
          <h2 className="text-4xl md:text-5xl lg:text-[54px] leading-tight text-[#111111] font-semibold mb-6">
            Everything you were about to ask
          </h2>
          <p className="text-[#555555] font-sans text-sm md:text-base max-w-sm leading-relaxed mb-6">
            Still curious? Our family support team replies in under two hours, seven days a week.
          </p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="group flex items-center gap-2 text-sm font-sans font-bold text-[#111111] hover:underline w-fit cursor-pointer"
          >
            Talk to a human 
            <Image
              src="/images/forward.png"
              alt="image"
              width={31}
              height={31}
              className="w-8 h-8 transform group-hover:translate-x-1 transition-transform"
            />
          </button>
        </div>

        {/* Right Column: Interactive Multiple-Open Accordion */}
        <div className="lg:col-span-7 flex flex-col">
          {faqData.map((item: FAQItem) => {
            const isOpen = openIds.includes(item.id);
            const panelId = `faq-panel-${item.id}`;

            return (
              <div
                key={item.id}
                className="border-t border-[#E5E5E5] last:border-b border-solid py-5"
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(item.id)}
                  className="w-full flex justify-between items-center text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E3D26] rounded-sm"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                >
                  <span className="text-base md:text-lg font-sans font-bold text-[#111111] pr-4">
                    {item.question}
                  </span>

                  <div
                    className={`shrink-0 flex items-center justify-center w-8 h-8 rounded-full border transition-colors duration-200 ${
                      isOpen
                        ? 'bg-[#0E3D26] border-[#0E3D26] text-white'
                        : 'bg-transparent text-[#111111] border-[#E5E5E5] group-hover:border-black'
                    }`}
                  >
                    <Image
                      src={isOpen ? '/images/close.png' : '/images/plus.png'}
                      alt=""
                      width={31}
                      height={31}
                      className="w-4 h-4 object-contain"
                    />
                  </div>
                </button>

                <div
                  id={panelId}
                  role="region"
                  className={`grid transition-all duration-300 ease-in-out font-sans ${
                    isOpen ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-[#555555] text-sm leading-relaxed pr-8">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Contact Form Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden relative font-sans">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-[#555555] hover:text-black transition-colors"
              aria-label="Close form"
            >
              <Image
                src="/images/close.png"
                alt="image"
                width={40}
                height={40}
                className="w-10 h-10"
              />
            </button>
            
            <div className="p-8">
              <h3 className="font-serif text-2xl font-semibold text-[#111111] mb-2">Talk to a human</h3>
              <p className="text-[#555555] text-sm mb-6">Our family support team typically answers in under two hours.</p>
              
              {isSubmitted ? (
                <div className="py-12 text-center flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-[#0E3D26] text-white flex items-center justify-center mb-4 text-xl">✓</div>
                  <h4 className="text-lg font-bold text-[#111111] mb-1">Message Sent!</h4>
                  <p className="text-[#555555] text-sm">We're pulling up your file now.</p>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">Your Name</label>
                    <input 
                      type="text" 
                      required 
                      className="w-full border border-[#E5E5E5] px-3 py-2 text-sm rounded focus:outline-none focus:border-black"
                      placeholder="Jane Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">Email Address</label>
                    <input 
                      type="email" 
                      required 
                      className="w-full border border-[#E5E5E5] px-3 py-2 text-sm rounded focus:outline-none focus:border-black"
                      placeholder="jane@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#111111] uppercase tracking-wider mb-1">How can we help?</label>
                    <textarea 
                      required 
                      rows={4} 
                      className="w-full border border-[#E5E5E5] px-3 py-2 text-sm rounded focus:outline-none focus:border-black resize-none"
                      placeholder="Tell us about your family's learning needs..."
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                    />
                  </div>
                  <button 
                    type="submit" 
                    className="w-full bg-[#0E3D26] text-white text-sm font-bold py-3 rounded hover:bg-[#092919] transition-colors mt-2"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default FAQSectionWithContact;