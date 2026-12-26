import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import EntitySupport from '../components/EntitySupport';
import ServicesSection from '../components/ServicesSection';
import ProcessSection from '../components/ProcessSection';
import TeamSection from '../components/TeamSection';
import WhyChooseUs from '../components/WhyChooseUs';
import InsightsSection from '../components/InsightsSection';
import FaqSection from '../components/FaqSection';
import BookingSection from '../components/BookingSection';
import Footer from '../components/Footer';
import FloatingActions from '../components/FloatingActions';
import ServiceModal from '../components/ServiceModal';
import ArticleModal from '../components/ArticleModal';
import { fetchServices, fetchArticles, fetchFaqs } from '../lib/api';
import { scrollToSection } from '../lib/scroll';
import { FALLBACK_SERVICES, FALLBACK_ARTICLES, FALLBACK_FAQS } from '../data/fallback';
import type { ServiceItem, ArticleItem, FaqItem } from '../types';

const CATEGORY_LABELS: Record<string, string> = {
  taxation: 'Taxation & Compliance',
  accounting: 'Accounting & Business Support',
  legal: 'Legal Services',
};

export default function HomePage() {
  const [services, setServices] = useState<ServiceItem[]>(FALLBACK_SERVICES);
  const [articles, setArticles] = useState<ArticleItem[]>(FALLBACK_ARTICLES);
  const [faqs, setFaqs] = useState<FaqItem[]>(FALLBACK_FAQS);

  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<ArticleItem | null>(null);
  const [prefill, setPrefill] = useState<{
    entityType?: string;
    serviceCategory?: string;
    serviceName?: string;
    message?: string;
  } | null>(null);

  useEffect(() => {
    if (window.location.hash) {
      const target = window.location.hash;
      setTimeout(() => scrollToSection(target), 80);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.allSettled([fetchServices(), fetchArticles(), fetchFaqs()]).then(
      ([sRes, aRes, fRes]) => {
        if (!active) return;
        if (sRes.status === 'fulfilled' && sRes.value.length > 0) setServices(sRes.value);
        if (aRes.status === 'fulfilled' && aRes.value.length > 0) setArticles(aRes.value);
        if (fRes.status === 'fulfilled' && fRes.value.length > 0) setFaqs(fRes.value);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  function scrollToContact(nextPrefill: typeof prefill) {
    setPrefill(nextPrefill);
    setSelectedService(null);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4]">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <EntitySupport
          onSelectEntity={(entityType) =>
            scrollToContact({
              entityType,
              serviceCategory: 'Multiple / Combined Advisory',
              message: `I would like taxation, accounting, and legal support for my ${entityType}.`,
            })
          }
        />
        <ServicesSection
          services={services}
          onInspectService={(service) => setSelectedService(service)}
          onBookService={(service) =>
            scrollToContact({
              serviceCategory: CATEGORY_LABELS[service.category] || 'Taxation & Compliance',
              serviceName: service.title,
              message: `I would like to inquire about ${service.title}.`,
            })
          }
        />
        <ProcessSection />
        <TeamSection
          onConsultMember={(memberName) =>
            scrollToContact({
              serviceCategory: memberName.includes('Shivani')
                ? 'Legal Services'
                : 'Taxation & Compliance',
              message: `I would like to schedule a consultation with ${memberName}.`,
            })
          }
        />
        <WhyChooseUs />
        <InsightsSection articles={articles} onReadArticle={(a) => setSelectedArticle(a)} />
        <FaqSection faqs={faqs} />
        <BookingSection prefill={prefill} />
      </main>
      <Footer />
      <FloatingActions />

      <ServiceModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onBook={(service) =>
          scrollToContact({
            serviceCategory: CATEGORY_LABELS[service.category] || 'Taxation & Compliance',
            serviceName: service.title,
            message: `I would like to inquire about ${service.title}.`,
          })
        }
      />
      <ArticleModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />
    </div>
  );
}
