import { Link } from 'react-router-dom';
import { useStore } from '../../contexts/StoreContext';
import { ChevronRight } from 'lucide-react';

function renderMarkdown(text) {
  if (!text) return '';
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n\n/g, '</p><p class="mb-4">')
    .replace(/\n/g, '<br/>');
}

function LegalPage({ title, content }) {
  const { config } = useStore();
  const finalContent = content?.replace(/{storeName}/g, config.storeName || 'Our Store');
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 pb-24 lg:pb-12">
      <div className="text-sm text-gray-400 mb-6 flex items-center gap-1">
        <Link to="/" className="hover:text-gray-900 dark:hover:text-white">Home</Link>
        <ChevronRight size={12}/> <span className="text-gray-600 dark:text-gray-300">{title}</span>
      </div>
      <h1 className="font-serif text-4xl font-light mb-8">{title}</h1>
      <div className="prose prose-gray dark:prose-invert max-w-none text-gray-600 dark:text-gray-400 leading-relaxed space-y-4">
        <p className="mb-4" dangerouslySetInnerHTML={{ __html: renderMarkdown(finalContent) }}/>
      </div>
    </div>
  );
}

export function PrivacyPolicy() {
  const { config } = useStore();
  return <LegalPage title="Privacy Policy" content={config.privacyPolicy}/>;
}

export function TermsOfService() {
  const { config } = useStore();
  return <LegalPage title="Terms of Service" content={config.termsOfService}/>;
}

export function ContactPage() {
  const { config } = useStore();
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 pb-24 lg:pb-12">
      <div className="text-sm text-gray-400 mb-6 flex items-center gap-1">
        <Link to="/" className="hover:text-gray-900 dark:hover:text-white">Home</Link>
        <ChevronRight size={12}/> Contact Us
      </div>
      <h1 className="font-serif text-4xl font-light mb-8">Contact Us</h1>
      <div className="card p-6 space-y-4">
        {config.contactEmail && (
          <div><p className="text-sm text-gray-400 mb-1">Email</p><a href={`mailto:${config.contactEmail}`} className="font-medium hover:underline">{config.contactEmail}</a></div>
        )}
        {config.contactPhone && (
          <div><p className="text-sm text-gray-400 mb-1">Phone</p><a href={`tel:${config.contactPhone}`} className="font-medium hover:underline">{config.contactPhone}</a></div>
        )}
        {config.address && (
          <div><p className="text-sm text-gray-400 mb-1">Address</p><p className="font-medium">{config.address}</p></div>
        )}
        {!config.contactEmail && !config.contactPhone && (
          <p className="text-gray-400">Contact details will appear here once configured in Admin → Store Settings.</p>
        )}
      </div>
      <div className="card p-6 mt-4">
        <h2 className="font-semibold mb-4">Send a Message</h2>
        <form className="space-y-3" onSubmit={e => { e.preventDefault(); alert('Message sent! We will get back to you soon.'); }}>
          <div><label className="text-sm font-medium mb-1 block">Name</label><input className="input" placeholder="Your name" required/></div>
          <div><label className="text-sm font-medium mb-1 block">Email</label><input className="input" type="email" placeholder="your@email.com" required/></div>
          <div><label className="text-sm font-medium mb-1 block">Message</label><textarea className="input min-h-[100px] resize-none" placeholder="How can we help?" required/></div>
          <button type="submit" className="btn-primary w-full rounded-xl">Send Message</button>
        </form>
      </div>
    </div>
  );
}
