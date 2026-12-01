'use client';

import React, { useState } from 'react';
import { ContactFormData } from "@/types/product";


const ContactForm: React.FC = () => {
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    message: '',
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert('Please fill out all fields.');
      return;
    }
    alert(`Thank you ${formData.name}, your message has been sent successfully!`);
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <div className="lg:pl-6">
      <h2 className="text-xl font-medium text-gray-600 mb-2">
        Send Us A Message
      </h2>
      <div className="w-9 h-[2px] bg-[#b58255] mb-8" />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Your Name"
            className="w-full bg-gray-50 border border-gray-200 text-sm p-3 rounded focus:outline-none focus:border-[#b58255] text-gray-700 transition-colors"
          />
        </div>
        <div>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Your Email"
            className="w-full bg-gray-50 border border-gray-200 text-sm p-3 rounded focus:outline-none focus:border-[#b58255] text-gray-700 transition-colors"
          />
        </div>
        <div>
          <textarea
            rows={4}
            name="message"
            value={formData.message}
            onChange={handleChange}
            placeholder="Your Message"
            className="w-full bg-gray-50 border border-gray-200 text-sm p-3 rounded focus:outline-none focus:border-[#b58255] text-gray-700 resize-none transition-colors"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-[#333333] hover:bg-[#444444] text-white text-sm font-semibold py-3.5 rounded tracking-wide transition-colors cursor-pointer"
        >
          Submit
        </button>
      </form>
    </div>
  );
};

export default ContactForm;
